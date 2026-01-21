import { getServerSession } from "next-auth/next";
import { authOptions } from "./[...nextauth]";
import axios from "axios";

const authApi = axios.create({
  baseURL: "https://kariyer.rossmann.com.tr/api",
  headers: {
    Accept: "application/json, text/plain, */*",
    "Accept-Language": "tr,en-US;q=0.9,en;q=0.8",
    "Content-Type": "application/json",
    Origin: "https://kariyer.rossmann.com.tr",
    Referer: "https://kariyer.rossmann.com.tr/",
    Connection: "keep-alive",
  },
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session || !session.accessToken) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    // Call refresh token API with GET request and query parameter
    const refreshToken = session.refreshToken || req.body.refreshToken;
    const response = await authApi.get("/account/RefreshToken", {
      params: {
        refreshToken: refreshToken,
      },
    });

    const data = response.data;

    if (!data.access_token) {
      throw new Error("No access token in refresh response");
    }

    // Parse expiry from JWT
    const base64Url = data.access_token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    const accessTokenExpires = JSON.parse(jsonPayload).exp * 1000;

    return res.status(200).json({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      accessTokenExpires,
    });
  } catch (error) {
    console.error("❌ Refresh token API error:", error.message);
    return res.status(401).json({
      error: "Token refresh failed",
      message: error.response?.data || error.message,
    });
  }
}
