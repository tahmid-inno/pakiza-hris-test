import { z } from "zod";
import type { AuthArea, AuthCompany, AuthUser } from "@/types/auth";
import type { loginSchema } from "../schemas/login.schema";

export type LoginFormValues = z.infer<typeof loginSchema>;

export interface LoginFormProps {
  onSubmit?: (values: LoginFormValues) => Promise<void> | void;
}

export interface LoginPayload {
  user_id: string;
  password: string;
}

export interface LoginResponseData {
  access_token: string;
  refresh_token: string;
  areas: AuthArea[];
  companies: AuthCompany[];
  user: AuthUser;
}

export interface LoginApiResponse {
  data: LoginResponseData;
  message: string;
  status: number;
  timestamp: string;
}
