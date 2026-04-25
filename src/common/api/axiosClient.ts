import axios from "axios";
import { API_BASE_URL, Endpoints, PageLinks } from "@common/Constants";
import { Storage } from "@common/utils/Storage";

export const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosClient.interceptors.request.use(async (config) => {
  const token = await Storage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// For handling multiple concurrent 401s
interface FailedQueueItem {
  resolve: (value: any) => void;
  reject: (reason: any) => void;
}

let isRefreshing = false;
let failedQueue: FailedQueueItem[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = "Bearer " + token;
            return axiosClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const authUser = await Storage.getAuthUser();
      const storedRefreshToken = await Storage.getRefreshToken();
      const refreshToken = storedRefreshToken || authUser?.refreshToken;

      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/${Endpoints.Refresh}`, {
            refresh_token: refreshToken,
          });

          if (response.data.status) {
  const access_token = response.data.access_token;
  const refresh_token = response.data.refresh_token || refreshToken;

            // Update storage
            await Storage.setAccessToken(access_token);
            await Storage.setRefreshToken(refresh_token);

            if (authUser) {
              authUser.accessToken = access_token;
              authUser.refreshToken = refresh_token;
              await Storage.setAuthUser(authUser);
            }

            axiosClient.defaults.headers.common[
              "Authorization"
            ] = `Bearer ${access_token}`;
            originalRequest.headers["Authorization"] = `Bearer ${access_token}`;

            processQueue(null, access_token);
            isRefreshing = false;

            return axiosClient(originalRequest);
          }
        } catch (refreshError) {
          processQueue(refreshError, null);
          isRefreshing = false;
        }
      }

      // If no refresh token or refresh failed
      await Storage.clearAuth();
      window.location.href = PageLinks.LOGIN;
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);
