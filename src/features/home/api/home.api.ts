import { apiClient } from "@/lib/api/axios";
import type {
  AreaLoginApiResponse,
  AreaLoginPayload,
  LoginApiResponse,
  LoginPayload,
} from "../types/login.types";

export const loginUser = (payload: LoginPayload) => {
  return apiClient.post<LoginApiResponse, LoginPayload>(
    "/auth/login",
    payload
  );
};

export const loginToArea = (payload: AreaLoginPayload) => {
  return apiClient.post<AreaLoginApiResponse, AreaLoginPayload>(
    "/auth/login-to-area",
    payload
  );
};
