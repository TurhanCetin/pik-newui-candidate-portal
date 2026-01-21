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

// Request queue for handling concurrent requests during token refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const session = await getSession();

    if (session?.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if error is 401 and request hasn't been retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      // If already refreshing, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const session = await getSession();

        if (!session?.refreshToken) {
          throw new Error("No refresh token available");
        }

        // Call our custom refresh endpoint
        const refreshResponse = await fetch("/api/auth/refresh", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            refreshToken: session.refreshToken,
          }),
        });

        if (!refreshResponse.ok) {
          throw new Error("Failed to refresh token");
        }

        const tokenData = await refreshResponse.json();

        // Update session with new tokens
        // Note: This triggers NextAuth to update the session
        await getSession();

        if (tokenData.accessToken) {
          // Process queued requests with new token
          processQueue(null, tokenData.accessToken);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${tokenData.accessToken}`;
          return api(originalRequest);
        } else {
          throw new Error("No access token in refresh response");
        }
      } catch (refreshError) {
        console.error(
          "🔴 Token refresh failed in interceptor:",
          refreshError.message,
        );

        // Process queue with error
        processQueue(refreshError, null);

        // Sign out user
        await signOut({ callbackUrl: "/login" });
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
