// Tüm API isteklerinin geçtiği ortak yardımcı.
// Sunucu adresi .env.local içindeki VITE_API_URL ile verilir (ör. VITE_API_URL=http://localhost:5000).
const BASE_URL = import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

// options: { method, body, signal, headers }
export async function request(path, { method = 'GET', body, signal, headers } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    signal,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // 204 gibi gövdesiz yanıtlarda JSON okunmaz.
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!res.ok) {
    const message = (data && data.message) || `İstek başarısız (${res.status})`;
    throw new ApiError(message, res.status, data);
  }
  return data;
}
