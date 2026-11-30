const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/+$/, "");

export const API_URL = (endpoint: string) => {
  const path = endpoint.replace(/^\/+/, "");

  return `${API_BASE_URL}/${path}`;
};