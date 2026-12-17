export const DEFAULT_API_URL = 'https://fastfood-store-api.vercel.app';
export type Product = { id: string; name: string; description: string; price: number; category: string; imageUrl: string };
export type CartLine = { key: string; product: Product; quantity: number; size: string; topping: string; note: string };
export type Order = { id: string; status?: string; createdAt?: string };
export type Customer = { id: string; name: string; phone: string };
export type Session = { token: string; user: Customer };
export class ApiError extends Error { constructor(message:string, public status:number) { super(message); } }
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${DEFAULT_API_URL}${path}`, { ...init, headers: { Accept: 'application/json', ...(init?.body ? {'Content-Type': 'application/json'} : {}), ...init?.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(typeof data.error === 'string' ? data.error : typeof data.message === 'string' ? data.message : 'Không thể hoàn tất yêu cầu.', response.status);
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
export async function placeOrder(body: unknown, token: string|null): Promise<any> { return request('/api/orders', { method: 'POST', body: JSON.stringify(body), headers: token ? {Authorization:`Bearer ${token}`} : {} }); }
export async function getOrder(id: string): Promise<any> { return request(`/api/orders/${encodeURIComponent(id)}`); }

function customer(value: any): Customer {
  if (!value || typeof value.id !== 'string' || typeof value.name !== 'string' || typeof value.phone !== 'string') throw new Error('Phản hồi tài khoản không hợp lệ.');
  return {id:value.id,name:value.name,phone:value.phone};
}
async function authenticate(path:string, body:unknown):Promise<Session> {
  const data = await request<any>(path,{method:'POST',body:JSON.stringify(body)});
  if (typeof data.token !== 'string' || !data.token) throw new Error('Phản hồi đăng nhập không hợp lệ.');
  return {token:data.token,user:customer(data.user)};
}
export function login(phone:string,password:string):Promise<Session> { return authenticate('/api/auth/login',{phone,password}); }
export function register(name:string,phone:string,password:string):Promise<Session> { return authenticate('/api/auth/register',{name,phone,password}); }
export async function getMe(token:string):Promise<Customer> { const data=await request<any>('/api/auth/me',{headers:{Authorization:`Bearer ${token}`}});return customer(data.user); }
export async function getMyOrders(token:string):Promise<Order[]> {
 const data=await request<any>('/api/me/orders',{headers:{Authorization:`Bearer ${token}`}});
 if(!Array.isArray(data.orders)) throw new Error('Dữ liệu đơn hàng không hợp lệ.');
 return data.orders.filter((x:any)=>x && x.id).map((x:any)=>({id:String(x.id),status:x.status??x.orderStatus,createdAt:x.createdAt??x.created_at}));
}
