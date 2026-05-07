const env = import.meta.env;

export const apiBaseUrl =
  env.VITE_API_BASE_URL !== undefined ? env.VITE_API_BASE_URL : "http://localhost:8080";
