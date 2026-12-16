import { mapProducts, Product } from '../data/products';
export type ApiResult<T> = { data: T; demo: boolean };
export const normalizeApiUrl = (url: string) => url.trim().replace(/\/+$/, '');
async function request<T>(base: string, route: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${normalizeApiUrl(base)}${route}`, { ...init, headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}), ...init?.headers } });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((typeof payload?.error === 'string' ? payload.error : payload?.error?.message) || payload?.message || 'Yêu cầu chưa thực hiện được.');
  return payload as T;
}
export async function getProducts(base: string): Promise<ApiResult<Product[]>> {
  const body = await request<any>(base, '/api/products');
  return { data: mapProducts(body), demo: false };
}
export async function placeOrder(base: string, body: unknown) { return request<any>(base, '/api/orders', { method: 'POST', body: JSON.stringify(body) }); }
export async function getOrder(base: string, id: string) { return request<any>(base, `/api/orders/${encodeURIComponent(id)}`); }
