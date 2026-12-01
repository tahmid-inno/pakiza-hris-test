import type { AuthArea, AuthCompany, AuthUser } from "@/types/auth";
import type { LoginFormValues } from "../schemas/login.schema";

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

export interface AuthSessionPayload {
  accessToken: string;
  refreshToken: string;
  areas: AuthArea[];
  companies: AuthCompany[];
  user: AuthUser;
  rememberMe: boolean;
}

export interface LoginFormProps {
  onSubmit?: (values: LoginFormValues) => Promise<void> | void;
}

export interface CredentialsFormProps {
  onSuccess: (session: AuthSessionPayload) => Promise<void> | void;
}

export interface WorkspaceFormProps {
  companies: AuthCompany[];
  areas: AuthArea[];
  defaultCompanyId?: string;
  onBack: () => void;
  onLaunch: (company: AuthCompany, area: AuthArea) => void;
}
