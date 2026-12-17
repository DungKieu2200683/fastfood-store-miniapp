export const DEFAULT_API_URL = 'https://fastfood-store-api.vercel.app';
export type Product = { id: string; name: string; description: string; price: number; category: string; imageUrl: string };
export type CartLine = { key: string; product: Product; quantity: number; size: string; topping: string; note: string };
export type Order = { id: string; status?: string; createdAt?: string };
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${DEFAULT_API_URL}${path}`, { ...init, headers: { Accept: 'application/json', ...(init?.body ? {'Content-Type': 'application/json'} : {}), ...init?.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : data.message || 'Không thể hoàn tất yêu cầu.');
  return data as T;
}
export async function getProducts(): Promise<Product[]> {
  const data = await request<any>('/api/products');
  const rows = Array.isArray(data) ? data : data.products;
  if (!Array.isArray(rows)) throw new Error('Dữ liệu thực đơn không hợp lệ.');
  return rows.filter((x:any) => x.available !== false).map((x:any) => ({ id: String(x.id ?? ''), name: String(x.name ?? ''), description: String(x.description ?? ''), price: Number(x.price), category: String(x.category ?? 'Món ngon'), imageUrl: String(x.imageUrl ?? x.image_url ?? x.image ?? '') })).filter((x:Product) => x.id && x.name && Number.isFinite(x.price) && x.price >= 0);
}
export async function getConfig(): Promise<{oaId: string}> {
  const x = await request<any>('/api/public/zalo-app-config');
  return { oaId: String(x.zalo_oa_id ?? x.zaloOaId ?? x.oaId ?? x.config?.zalo_oa_id ?? '') };
}
export async function placeOrder(body: unknown): Promise<any> { return request('/api/orders', { method: 'POST', body: JSON.stringify(body) }); }
export async function getOrder(id: string): Promise<any> { return request(`/api/orders/${encodeURIComponent(id)}`); }
