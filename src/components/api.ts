// [DISABLED FOR LOCAL STORAGE MODE] All backend API code is commented out and preserved for future/reference use.
/*
import { message } from "antd";
import { store } from "../store";
import { login, logout } from "../store/features/authSlice";

export const BASE_URL = import.meta.env.VITE_BASE_URL; // NO trailing slash
export const LOGINENDPOINT = import.meta.env.VITE_LOGIN_ENDPOINT;
export const LOGOUTENDPOINT = import.meta.env.VITE_LOGOUT_ENDPOINT;
export const REFRESHPOINT = import.meta.env.VITE_REFRESH_ENDPOINT;

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

const getAuthHeaders = (): HeadersInit => {
  const state = store.getState();
  const token = state.auth.accessToken;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const customFetch = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<any> => {
  const url = `${BASE_URL}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;

  // Attach headers
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...getAuthHeaders(),
    ...(options.headers || {}),
  };

  const config = {
    ...options,
    headers,
    credentials: "include" as RequestCredentials,
  };

  try {
    const response = await fetch(url, config);

    // Handle 401 Unauthorized
    if (response.status === 401 && endpoint !== LOGINENDPOINT) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              // Retry with new token
              const newHeaders = { ...headers, Authorization: `Bearer ${token}` };
              resolve(customFetch(endpoint, { ...options, headers: newHeaders }));
            },
            reject: (err) => reject(err),
          });
        });
      }

      isRefreshing = true;

      try {
        const refreshResponse = await fetch(`${BASE_URL}${REFRESHPOINT}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });

        if (refreshResponse.ok) {
          const data = await refreshResponse.json();
          const newToken = data.accessToken;
          store.dispatch(login(newToken));
          processQueue(null, newToken);

          // Retry original request
          return customFetch(endpoint, options);
        } else {
          throw new Error("Refresh failed");
        }
      } catch (refreshError) {
        processQueue(refreshError, null);
        store.dispatch(logout());
        window.location.href = "/"; // Force redirect
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (!response.ok) {
      const text = await response.text();
      let errorMsg = text;
      try {
        const json = JSON.parse(text);
        errorMsg = json.message || text;
      } catch (e) { }
      throw new Error(errorMsg || `Request failed with status ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return { success: true };
    }

    return response.json();
  } catch (error: any) {
    if (endpoint !== LOGINENDPOINT && endpoint !== REFRESHPOINT) {
      message.error(error.message || "Something went wrong");
    }
    throw error;
  }
};

export const GET = (endpoint: string, query?: Record<string, any>) => {
  let url = endpoint;
  if (query) {
    const searchParams = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    url += `?${searchParams.toString()}`;
  }
  return customFetch(url, { method: "GET" });
};

export const POST = (
  endpoint: string,
  body?: Record<string, any> | FormData,
  query?: Record<string, any>
) => {
  let url = endpoint;
  if (query) {
    const searchParams = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    url += `?${searchParams.toString()}`;
  }

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  return customFetch(url, {
    method: "POST",
    body: isFormData ? (body as FormData) : JSON.stringify(body || {}),
    // If FormData, let browser set Content-Type
    headers: isFormData ? { "Content-Type": undefined } : undefined,
  } as any);
};

export const PUT = (
  endpoint: string,
  body?: Record<string, any> | FormData,
  query?: Record<string, any>
) => {
  let url = endpoint;
  if (query) {
    const searchParams = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    url += `?${searchParams.toString()}`;
  }

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  return customFetch(url, {
    method: "PUT",
    body: isFormData ? (body as FormData) : JSON.stringify(body || {}),
    headers: isFormData ? { "Content-Type": undefined } : undefined,
  } as any);
};

export const DELETE = (
  endpoint: string,
  query?: Record<string, any>,
  body?: Record<string, any>
) => {
  let url = endpoint;
  if (query) {
    const searchParams = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    url += `?${searchParams.toString()}`;
  }

  return customFetch(url, {
    method: "DELETE",
    body: body ? JSON.stringify(body) : undefined,
  });
};

export const PATCH = (
  endpoint: string,
  body?: Record<string, any> | FormData,
  query?: Record<string, any>
) => {
  let url = endpoint;
  if (query) {
    const searchParams = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    url += `?${searchParams.toString()}`;
  }

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  return customFetch(url, {
    method: "PATCH",
    body: isFormData ? (body as FormData) : JSON.stringify(body || {}),
    headers: isFormData ? { "Content-Type": undefined } : undefined,
  } as any);
};

export const uploadImage = async (
  endpoint: string,
  formData: FormData
) => {
  const url = `${BASE_URL}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;
  const res = await fetch(url, {
    method: "POST",
    body: formData,
    // ❌ DO NOT set headers
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Image upload failed");
  }

  return res.json();
};
*/
export {};
