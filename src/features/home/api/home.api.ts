import { apiClient } from "@/lib/api/axios";
import type { LoginApiResponse, LoginPayload } from "../types/login.types";

export const loginUser = (payload: LoginPayload) => {
  return apiClient.post<LoginApiResponse, LoginPayload>(
    "/auth/login",
    payload
  );
};
