import { axiosClient } from "./axiosClient";
import { Endpoints } from "../Constants";
import { Storage } from "../utils/Storage";

export const loginApi = async (payload: {
  identifier: string;
  password: string;
}) => {
  const res = await axiosClient.post(Endpoints.Login, payload);
  return res.data;
};

export const logoutApi = async () => {
  try {
    const refreshToken = Storage.getRefreshToken();

    // If no token, just return (still clear local later)
    if (!refreshToken) {
      return { status: false, message: "No refresh token" };
    }

    const res = await axiosClient.post(Endpoints.Logout, {
      refresh_token: refreshToken,
    });

    return res.data;
  } catch (error: any) {
    // Do NOT block logout on API failure
    console.warn("Logout API failed:", error?.response?.data || error.message);
    return { status: false, message: "Logout API failed" };
  }
};