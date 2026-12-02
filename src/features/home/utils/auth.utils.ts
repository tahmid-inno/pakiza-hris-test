import type {
  AreaLoginApiResponse,
  LoginApiResponse,
} from "../types/login.types";

export const extractAuthCredentials = (response: LoginApiResponse) => {
  const { access_token, refresh_token, areas, companies, user } = response.data;

  return {
    accessToken: access_token,
    refreshToken: refresh_token,
    areas,
    companies,
    user,
  };
};

export const extractAreaAuthCredentials = (response: AreaLoginApiResponse) => {
  const {
    access_token,
    refresh_token,
    area_id,
    area_name,
    company_id,
    compliance,
    group_id,
  } = response.data;

  return {
    accessToken: access_token,
    refreshToken: refresh_token,
    areaId: area_id,
    areaName: area_name,
    companyId: company_id,
    compliance,
    groupId: group_id,
  };
};
