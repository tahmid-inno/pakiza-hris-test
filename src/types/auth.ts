export interface AuthArea {
  id: string;
  area_name: string;
  area_code: string;
  company_id: string;
}

export interface AuthCompany {
  id: string;
  company_name: string;
  company_code: string;
  group_id: string;
  compliance: boolean;
}

export interface AuthUser {
  area: string;
  area_id: string;
  company_id: string;
  compliance: boolean;
  department_id: string;
  department_name: string;
  email: string | null;
  employee_id: string;
  employee_id_system: string;
  first_name: string;
  last_name: string;
  name: string;
  profile_pic: string;
  redirect_url: string;
  role_id: string;
  role_name: string;
  user_id: string;
  user_id_system: string;
}

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  areas: AuthArea[];
  companies: AuthCompany[];
  selectedCompany: AuthCompany | null;
  selectedArea: AuthArea | null;
  isAuthenticated: boolean;
}

export interface SetCredentialsPayload {
  user: AuthUser;
  accessToken: string;
  refreshToken?: string | null;
  areas?: AuthArea[];
  companies?: AuthCompany[];
}

export interface SetWorkspacePayload {
  company: AuthCompany;
  area: AuthArea;
  accessToken?: string;
  refreshToken?: string;
  compliance?: boolean;
}
