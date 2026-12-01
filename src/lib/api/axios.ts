import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import Cookies from "js-cookie";
import { getBaseUrl } from "@/lib/base-url";
import type { TError } from "@/types/common";

export class ApiClientError extends Error {
  status: number;
  data?: unknown;
  success: boolean;

  constructor(message: string, status = 500, data?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.data = data;
    this.success = false;
  }
}

type TokenGetter = () => string | null | undefined;
type UnauthorizedHandler = () => void;

let tokenGetter: TokenGetter | null = null;
let unauthorizedHandler: UnauthorizedHandler | null = null;

/**
 * Registers a client-side token getter (e.g., Redux store accessToken)
 * so Axios attaches the latest Bearer token without circular store imports.
 */
export const registerAuthTokenGetter = (getter: TokenGetter | null) => {
  tokenGetter = getter;
};

/**
 * Registers a callback invoked on 401 Unauthorized responses in the browser.
 */
export const registerUnauthorizedHandler = (
  handler: UnauthorizedHandler | null
) => {
  unauthorizedHandler = handler;
};

const resolveClientToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return tokenGetter?.() || Cookies.get("accessToken") || null;
};

/**
 * Shared Axios instance configured with the environment base URL,
 * credentials, request auth injection, and normalized error handling.
 */
export const axiosInstance: AxiosInstance = axios.create({
  baseURL: getBaseUrl() ?? "",
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Let the browser/Axios set multipart boundary automatically for FormData
    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    if (!config.headers.Authorization) {
      const token = resolveClientToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<Partial<TError["data"]>>) => {
    const status = error.response?.status ?? 500;
    const data = error.response?.data;
    const message =
      data?.message || error.message || "An unexpected error occurred";

    if (status === 401 && typeof window !== "undefined") {
      unauthorizedHandler?.();
    }

    return Promise.reject(new ApiClientError(message, status, data));
  }
);

/**
 * Typed convenience wrapper around axiosInstance that unwraps response.data.
 */
export const apiClient = {
  get: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const response = await axiosInstance.get<T>(url, config);
    return response.data;
  },

  post: async <T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig<D>
  ): Promise<T> => {
    const response = await axiosInstance.post<T>(url, data, config);
    return response.data;
  },

  put: async <T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig<D>
  ): Promise<T> => {
    const response = await axiosInstance.put<T>(url, data, config);
    return response.data;
  },

  patch: async <T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig<D>
  ): Promise<T> => {
    const response = await axiosInstance.patch<T>(url, data, config);
    return response.data;
  },

  delete: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const response = await axiosInstance.delete<T>(url, config);
    return response.data;
  },
};

export default axiosInstance;
