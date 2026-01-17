import axios from "axios";
import { getSession, signOut } from "next-auth/react";

const api = axios.create({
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

api.interceptors.request.use(
  async (config) => {
    const session = await getSession();

    if (session?.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // await signOut({ callbackUrl: "/login" });
    }
    return Promise.reject(error);
  }
);

export default api;
