const BASE_URL = "https://estate-link-production.up.railway.app";

export async function api(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(BASE_URL + endpoint, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  return res.json();
}