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
        .join("")
    );
    return JSON.parse(jsonPayload).exp * 1000;
  } catch (e) {
    return Date.now() + 3600 * 1000;
  }
}

async function refreshAccessToken(token) {
  console.log("çalıştı");
  try {
    const response = await api.post("/account/RefreshToken", {
      refresh_token: token.refreshToken,
    });

    const data = response.data;

    console.log(data);

    return {
      ...token,
      accessToken: data.access_token,
      accessTokenExpires: parseJwtExpiry(data.access_token),
      refreshToken: data.refresh_token ?? token.refreshToken,
    };
  } catch (error) {
    console.error(
      "Token Yenileme Hatası:",
      error.response?.data || error.message
    );
    return { ...token, error: "RefreshAccessTokenError" };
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
            error.response?.data?.message || "Giriş bilgileri hatalı!"
          );
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      console.log("Şu an:", Date.now());
      console.log("Token Bitiş:", token.accessTokenExpires);
      if (user) {
        return {
          accessToken: user.access_token,
          refreshToken: user.refresh_token,
          accessTokenExpires: parseJwtExpiry(user.access_token),
          user_id: user.user_id,
          display_name: user.display_name,
          customer_id: user.customer_id,
          email: user.emailAddress || user.email,
        };
      }

      if (Date.now() < token.accessTokenExpires) {
        return token;
      }

      console.log("Access Token süresi doldu, yenileniyor...");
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
