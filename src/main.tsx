import React, { ErrorInfo, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { demoProducts, Product } from './data/products';
import { getOrder, getProducts, normalizeApiUrl, placeOrder } from './services/api';
import { nativeStorage } from './services/storage';
import './style.css';

type CartLine = { product: Product; quantity: number };
type OrderInfo = { id: string; status?: string; createdAt?: string };
const defaultApi = normalizeApiUrl(import.meta.env.VITE_API_URL || '');
const money = (value: number) => `${value.toLocaleString('vi-VN')}đ`;
const categories = ['Tất cả', 'Combo', 'Burger', 'Gà', 'Ăn kèm', 'Đồ uống'];
const statusText: Record<string, string> = { 'Mới nhận': 'Đã tiếp nhận', 'Đang chuẩn bị': 'Đang chuẩn bị', 'Đang giao': 'Đang giao', 'Hoàn thành': 'Đã giao', 'Đã hủy': 'Đã hủy' };

function NavIcon({ name }: { name: string }) {
  const common = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const };
  if (name === 'menu') return <svg {...common}><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" /></svg>;
  if (name === 'cart') return <svg {...common}><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>;
  if (name === 'track') return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
  return <svg {...common}><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.3 1-1.4 2.4-1.6-.7a8 8 0 0 1-1.5.9l-.3 1.7h-2.8l-.3-1.7a8 8 0 0 1-1.5-.9l-1.6.7-1.4-2.4 1.3-1a7 7 0 0 1 0-1.8l-1.3-1 1.4-2.4 1.6.7a8 8 0 0 1 1.5-.9l.3-1.7h2.8l.3 1.7a8 8 0 0 1 1.5.9l1.6-.7 1.4 2.4-1.3 1a7 7 0 0 1 0 1.8Z" transform="translate(-1 -1)"/></svg>;
}

class ErrorBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('FastFood UI error', error, info); }
  render() { return this.state.failed ? <div className="fatal"><h1>Ứng dụng gặp trục trặc</h1><p>Bạn có thể tải lại để tiếp tục đặt món.</p><button className="button primary" onClick={() => location.reload()}>Tải lại ứng dụng</button></div> : this.props.children; }
}

function App() {
  const [apiUrl, setApiUrl] = useState(() => nativeStorage.get('api-url', defaultApi));
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [demo, setDemo] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState<CartLine[]>(() => nativeStorage.get('cart', []));
  const [category, setCategory] = useState('Tất cả');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'menu' | 'cart' | 'track' | 'settings'>('menu');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notice, setNotice] = useState('');
  const [orderId, setOrderId] = useState(() => nativeStorage.get('last-order', ''));
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [orderLoading, setOrderLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const total = useMemo(() => cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0), [cart]);
  const count = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);
  const visibleProducts = useMemo(() => products.filter(p => (category === 'Tất cả' || p.category === category) && p.name.toLowerCase().includes(query.toLowerCase())), [products, category, query]);

  useEffect(() => { nativeStorage.set('cart', cart); }, [cart]);
  useEffect(() => { if (apiUrl) void loadMenu(); }, []);
  async function loadMenu(baseUrl = apiUrl) {
    if (!baseUrl) { setLoadError('Chưa cấu hình địa chỉ API. Đang hiển thị thực đơn minh họa.'); return; }
    setLoading(true); setLoadError('');
    try { const result = await getProducts(baseUrl); if (!result.data.length) throw new Error('Thực đơn từ máy chủ hiện chưa có món.'); setProducts(result.data); setDemo(result.demo); }
    catch { setLoadError('Chưa kết nối được thực đơn. Bạn vẫn có thể xem và thử đặt món với dữ liệu minh họa.'); setProducts(demoProducts); setDemo(true); }
    finally { setLoading(false); }
  }
  function updateCart(product: Product, delta: number) {
    setCart(lines => {
      const current = lines.find(line => line.product.id === product.id);
      if (!current && delta > 0) return [...lines, { product, quantity: 1 }];
      return lines.map(line => line.product.id === product.id ? { ...line, quantity: line.quantity + delta } : line).filter(line => line.quantity > 0);
    });
  }
  async function submitOrder(event: React.FormEvent) {
    event.preventDefault(); setNotice('');
    if (!name.trim() || !/^\+?[0-9\s()-]{8,16}$/.test(phone.trim()) || !address.trim() || !cart.length) { setNotice('Vui lòng kiểm tra họ tên, số điện thoại, địa chỉ và món đã chọn.'); return; }
    if (!apiUrl) { setNotice('Chưa cấu hình API nên chưa thể gửi đơn thật. Mở mục Cài đặt API để cấu hình.'); return; }
    setBusy(true);
    try {
      const result = await placeOrder(apiUrl, { customerName: name.trim(), phone: phone.trim(), address: address.trim(), items: cart.map(line => ({ productId: line.product.id, quantity: line.quantity })) });
      const created = result?.order ?? result;
      if (!created?.id) throw new Error('Máy chủ chưa xác nhận mã đơn hàng.');
      const id = String(created.id); setOrderId(id); nativeStorage.set('last-order', id); setOrder({ id, status: created.status ?? 'pending', createdAt: created.createdAt }); setCart([]); setNotice('Đặt món thành công! Đơn hàng đã được gửi đến quán.'); setTab('track');
    } catch { setNotice('Chưa gửi được đơn hàng. Vui lòng thử lại sau ít phút; giỏ hàng của bạn vẫn được giữ nguyên.'); }
    finally { setBusy(false); }
  }
  async function trackOrder(event?: React.FormEvent) {
    event?.preventDefault();
    if (!orderId.trim() || !apiUrl) { setNotice('Nhập mã đơn và kiểm tra cấu hình API để theo dõi.'); return; }
    setOrderLoading(true); setNotice('');
    try { const result = await getOrder(apiUrl, orderId.trim()); const detail = result?.order ?? result; setOrder({ id: String(detail.id ?? orderId), status: detail.status ?? detail.orderStatus, createdAt: detail.createdAt }); setNotice('Đã cập nhật trạng thái đơn hàng.'); }
    catch { setOrder(null); setNotice('Không tìm thấy đơn hoặc chưa kết nối được. Hãy kiểm tra mã đơn và thử lại.'); }
    finally { setOrderLoading(false); }
  }
  function saveApi(value: string) { const normalized = normalizeApiUrl(value); setApiUrl(normalized); nativeStorage.set('api-url', normalized); setNotice('Đã lưu cấu hình API.'); }

  return <div className="app-shell">
    <header className="app-header"><div className="brand-mark" aria-hidden="true">F</div><div className="brand-copy"><strong>FastFood</strong><span>Đặt món nhanh · giao tận nơi</span></div></header>
    <main className="page-content">
      {tab === 'menu' && <>
        <section className="welcome"><div><span className="eyebrow">BỮA NGON HÔM NAY</span><h1>Món ngon,<br />đến thật nhanh.</h1><p>Chọn món yêu thích, quán lo phần còn lại.</p></div><span className="welcome-art" aria-hidden="true">🍔</span></section>
        {demo && <div className="demo-note"><span>●</span> DỮ LIỆU MINH HỌA — chưa phải thực đơn thật</div>}
        {loadError && <div className="error-banner" role="status"><p>{loadError}</p><button className="text-button" onClick={() => void loadMenu()}>Thử tải lại</button></div>}
        <div className="section-heading"><div><span className="eyebrow">THỰC ĐƠN</span><h2>Chọn món ngon</h2></div>{loading && <span className="muted">Đang tải…</span>}</div>
        <label className="search-box"><span aria-hidden="true">⌕</span><input aria-label="Tìm món ăn" placeholder="Bạn muốn ăn gì?" value={query} onChange={e => setQuery(e.target.value)} /></label>
        <div className="category-row" role="tablist" aria-label="Danh mục món ăn">{categories.map(item => <button key={item} role="tab" aria-selected={category === item} className={category === item ? 'category active' : 'category'} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <div className="product-list">{visibleProducts.length ? visibleProducts.map(product => <article className="product-row" key={product.id}><div className="product-art" aria-hidden="true">{product.emoji}</div><div className="product-info">{product.popular && <span className="popular-label">BÁN CHẠY</span>}<h3>{product.name}</h3><p>{product.description}</p><strong>{money(product.price)}</strong></div><button className="add-button" aria-label={`Thêm ${product.name} vào giỏ`} onClick={() => updateCart(product, 1)}>+</button></article>) : <div className="empty-state">Không tìm thấy món phù hợp. Thử từ khóa khác nhé.</div>}</div>
      </>}
      {tab === 'cart' && <><div className="page-title"><span className="eyebrow">ĐƠN CỦA BẠN</span><h1>Giỏ hàng</h1><p>{count ? `${count} món đã chọn` : 'Giỏ hàng đang trống'}</p></div>
        {!cart.length ? <div className="empty-state"><span>🛍️</span><h2>Chưa có món nào</h2><p>Chọn vài món ngon từ thực đơn nhé.</p><button className="text-button" onClick={() => setTab('menu')}>Xem thực đơn →</button></div> : <>
          <div className="cart-lines">{cart.map(line => <div className="cart-line" key={line.product.id}><span className="cart-emoji">{line.product.emoji}</span><div className="cart-name"><strong>{line.product.name}</strong><span>{money(line.product.price)} / món</span></div><div className="quantity-control"><button aria-label="Giảm số lượng" onClick={() => updateCart(line.product, -1)}>−</button><span>{line.quantity}</span><button aria-label="Tăng số lượng" onClick={() => updateCart(line.product, 1)}>+</button></div></div>)}</div>
          <div className="total-row"><span>Tạm tính</span><strong>{money(total)}</strong></div>
          <form className="checkout-form" onSubmit={submitOrder}><h2>Thông tin giao hàng</h2><label>Họ và tên<input autoComplete="name" placeholder="Tên người nhận" value={name} onChange={e => setName(e.target.value)} /></label><label>Số điện thoại<input type="tel" inputMode="tel" autoComplete="tel" placeholder="09xx xxx xxx" value={phone} onChange={e => setPhone(e.target.value)} /></label><label>Địa chỉ giao hàng<textarea autoComplete="street-address" placeholder="Số nhà, tên đường, phường/xã…" value={address} onChange={e => setAddress(e.target.value)} /></label>{notice && <div className="inline-notice" role="status">{notice}</div>}<button className="button primary full" type="submit" disabled={busy}>{busy ? 'Đang gửi đơn…' : `Đặt món · ${money(total)}`}</button></form>
        </>}
      </>}
      {tab === 'track' && <><div className="page-title"><span className="eyebrow">CẬP NHẬT ĐƠN</span><h1>Theo dõi đơn hàng</h1><p>Nhập mã đơn quán đã gửi để xem tiến độ.</p></div><form className="track-form" onSubmit={trackOrder}><label htmlFor="order-id">Mã đơn hàng</label><div className="track-input"><input id="order-id" placeholder="Ví dụ: ORD-12345" value={orderId} onChange={e => setOrderId(e.target.value)} /><button type="submit" disabled={orderLoading}>{orderLoading ? '…' : 'Tra cứu'}</button></div></form>{order && <section className="order-status"><span className="status-icon">{order.status === 'Hoàn thành' ? '✓' : '⌁'}</span><span className="eyebrow">MÃ ĐƠN · {order.id}</span><h2>{statusText[order.status ?? ''] ?? 'Đang cập nhật'}</h2><p>Trạng thái mới nhất của đơn hàng từ quán.</p><div className="status-steps">{['Mới nhận', 'Đang chuẩn bị', 'Đang giao', 'Hoàn thành'].map((status, index) => <div className={`status-step ${status === order.status ? 'current' : ''} ${['Mới nhận','Đang chuẩn bị','Đang giao','Hoàn thành'].indexOf(order.status ?? '') > index ? 'done' : ''}`} key={status}><span>{index + 1}</span><label>{statusText[status]}</label></div>)}</div></section>}{notice && <div className="inline-notice" role="status">{notice}</div>}{demo && <p className="demo-footnote">Theo dõi đơn chỉ hoạt động khi đã kết nối API thật. Thông tin minh họa không tạo đơn thực.</p>}</>}
      {tab === 'settings' && <><div className="page-title"><span className="eyebrow">KẾT NỐI ỨNG DỤNG</span><h1>Cấu hình API</h1><p>Nhập địa chỉ API của cửa hàng để tải thực đơn và gửi đơn thật.</p></div><form className="settings-form" onSubmit={e => { e.preventDefault(); const base = (e.currentTarget.elements.namedItem('api-url') as HTMLInputElement).value; saveApi(base); void loadMenu(normalizeApiUrl(base)); }}><label htmlFor="api-url">Địa chỉ API (HTTPS)</label><input id="api-url" name="api-url" type="url" inputMode="url" placeholder="https://api.tenmien.vn" defaultValue={apiUrl} /><p className="helper-text">Chỉ nhập URL gốc của API (ví dụ: https://api.example.vn). Không điền khóa bí mật tại đây.</p><button className="button primary full" type="submit">Lưu và kết nối</button></form><div className="connection-info"><span className={`connection-dot ${apiUrl ? 'configured' : ''}`}></span><span>{apiUrl ? `Đã cấu hình: ${apiUrl}` : 'Chưa cấu hình địa chỉ API'}</span></div>{loadError && <div className="error-banner"><p>{loadError}</p><button className="text-button" onClick={() => void loadMenu()}>Thử lại</button></div>}</>}
    </main>
    <footer className="bottom-nav" aria-label="Điều hướng chính">{([['menu','Thực đơn'],['cart',`Giỏ${count ? ` · ${count}` : ''}`],['track','Đơn hàng'],['settings','Cài đặt']] as const).map(([key, label]) => <button key={key} className={tab === key ? 'nav-item active' : 'nav-item'} aria-current={tab === key ? 'page' : undefined} onClick={() => { setTab(key); setNotice(''); }}><NavIcon name={key} /><small>{label}</small></button>)}</footer>
  </div>;
}

createRoot(document.getElementById('app')!).render(<ErrorBoundary><App /></ErrorBoundary>);
