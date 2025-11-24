import { useAuth } from "@clerk/clerk-react";
import { DELETE, GET, POST, PUT } from "../adapter/requests";

/**
 * Hook that wraps the shared axios helpers and automatically injects
 * the current Clerk session token as `Authorization: Bearer <token>`.
 *
 * Usage:
 *   const api = useAuthedRequests();
 *   const projects = await api.get<Project[]>("/projects");
 */
export function useAuthedRequests() {
  const { getToken } = useAuth();

  const withAuth = async (config?: any) => {
    const token = await getToken();
    return {
      ...(config || {}),
      headers: {
        ...(config?.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    };
  };

  return {
    get: async <T>(url: string, config?: any) =>
      GET<T>(url, await withAuth(config)),
    post: async <T>(url: string, data?: any, config?: any) =>
      POST<T>(url, data, await withAuth(config)),
    put: async <T>(url: string, data?: any, config?: any) =>
      PUT<T>(url, data, await withAuth(config)),
    del: async <T>(url: string, config?: any) =>
      DELETE<T>(url, await withAuth(config)),
  };
}


