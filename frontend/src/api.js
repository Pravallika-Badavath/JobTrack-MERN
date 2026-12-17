const BASE = "/api/applications";

async function request(url, options) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

export const getApplications = () => request(BASE);
export const createApplication = (body) =>
  request(BASE, { method: "POST", body: JSON.stringify(body) });
export const updateApplication = (id, body) =>
  request(`${BASE}/${id}`, { method: "PUT", body: JSON.stringify(body) });
export const deleteApplication = (id) => request(`${BASE}/${id}`, { method: "DELETE" });
