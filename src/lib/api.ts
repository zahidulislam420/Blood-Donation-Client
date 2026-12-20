import axios, {
  AxiosHeaders,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { authClient } from "@/lib/auth-client";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

export async function authenticatedRequest<T = unknown>(
  config: AxiosRequestConfig,
): Promise<AxiosResponse<T>> {
  const { data, error } = await authClient.token();

  if (error) {
    throw error;
  }

  if (!data?.token) {
    throw new Error("Unable to retrieve an authentication token");
  }

  const headers = new AxiosHeaders();
  for (const [name, value] of Object.entries(config.headers ?? {})) {
    if (value !== undefined) {
      headers.set(name, value);
    }
  }
  headers.set("Authorization", `Bearer ${data.token}`);

  return api.request<T>({
    ...config,
    headers,
  });
}
