import api from "@/lib/axios";
import { getToken } from "next-auth/jwt";

export default async function handler(req, res) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token) {
    return res.status(200).json({ success: true });
  }

  try {
    const res = await api.post(
      "/account/Logout",
      {
        refreshToken: token.refreshToken,
      },
      {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
        },
      },
    );

    console.log(res);

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error(
      "Backend Logout Error:",
      error.response?.data || error.message,
    );
    return res.status(200).json({ success: true });
  }
}
