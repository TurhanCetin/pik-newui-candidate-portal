import api from "@/lib/axios";
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

function parseJwtExpiry(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join(""),
    );
    return JSON.parse(jsonPayload).exp * 1000;
  } catch (e) {
    return Date.now() + 3600 * 1000;
  }
}

async function refreshAccessToken(token) {
  console.log("🔄 Attempting to refresh access token...");

  try {
    const response = await api.get("/account/RefreshToken", {
      params: {
        refreshToken: token.refreshToken,
      },
    });

    const data = response.data;

    if (!data.access_token) {
      throw new Error("No access token in refresh response");
    }

    const newExpiry = parseJwtExpiry(data.access_token);
    console.log(
      "✅ Token refreshed successfully! New expiry:",
      new Date(newExpiry).toLocaleString(),
    );

    return {
      ...token,
      accessToken: data.access_token,
      accessTokenExpires: newExpiry,
      refreshToken: data.refresh_token ?? token.refreshToken,
      error: undefined, // Clear any previous errors
    };
  } catch (error) {
    console.error(
      "❌ Token refresh failed:",
      error.response?.data || error.message,
    );

    // Return token with error flag
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {},
      async authorize(credentials) {
        try {
          const payload = {
            emailAddress: credentials.email,
            userCode: credentials.password,
            examId: parseInt(credentials.examId || 0),
            customerId: parseInt(credentials.customerId),
          };

          const res = await api.post("account/LoginCandidate", payload);

          const user = res.data;

          if (user && user.access_token) {
            return user;
          }

          return null;
        } catch (error) {
          console.error("Authorize Error:", error);
          throw new Error(
            error.response?.data?.message || "Giriş bilgileri hatalı!",
          );
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Initial sign in
      if (user) {
        const accessTokenExpires = parseJwtExpiry(user.access_token);
        console.log(
          "🔐 New login - Token expires at:",
          new Date(accessTokenExpires).toLocaleString(),
        );

        return {
          accessToken: user.access_token,
          refreshToken: user.refresh_token,
          accessTokenExpires,
          user_id: user.user_id,
          display_name: user.display_name,
          customer_id: user.customer_id,
          email: user.emailAddress || user.email,
        };
      }

      // Add 5-minute buffer before expiry
      const BUFFER_TIME = 5 * 60 * 1000; // 5 minutes
      const now = Date.now();
      const timeUntilExpiry = token.accessTokenExpires - now;

      // Token is still valid (with buffer)
      if (now < token.accessTokenExpires - BUFFER_TIME) {
        console.log(
          `✅ Token valid for ${Math.floor(timeUntilExpiry / 60000)} more minutes`,
        );
        return token;
      }

      // Token will expire soon or has expired, refresh it
      console.log("⚠️  Token will expire soon or expired, refreshing...");
      console.log("Current time:", new Date(now).toLocaleString());
      console.log(
        "Token expires:",
        new Date(token.accessTokenExpires).toLocaleString(),
      );

      return refreshAccessToken(token);
    },

    async session({ session, token }) {
      session.user = {
        id: token.user_id,
        name: token.display_name,
        email: token.email,
        customerId: token.customer_id,
      };
      session.accessToken = token.accessToken;
      session.error = token.error;
      return session;
    },
  },
  pages: { signIn: "/login" },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
