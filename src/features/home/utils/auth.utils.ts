import type { LoginApiResponse } from "../types/login.types";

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
