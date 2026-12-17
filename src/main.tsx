import React,{useEffect,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ProductSheet} from './components/ProductSheet';
import {Icon} from './components/Icons';
import {Menu} from './pages/Menu';
import {Cart} from './pages/Cart';
import {Orders} from './pages/Orders';
import {Profile} from './pages/Profile';
import {ApiError,CartLine,Customer,getConfig,getMe,getProducts,login,placeOrder,Product,register,Session} from './services/api';
import {nativeStorage} from './services/storage';
import './styles/app.css';
type Tab='menu'|'cart'|'orders'|'profile';
const money=(n:number)=>`${n.toLocaleString('vi-VN')}đ`;
function App(){
 const [tab,setTab]=useState<Tab>('menu'),[products,setProducts]=useState<Product[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[selected,setSelected]=useState<Product|null>(null),[cart,setCart]=useState<CartLine[]>([]),[oaId,setOaId]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[lastOrder,setLastOrder]=useState(()=>nativeStorage.get('last-order',''));
 const [token,setToken]=useState<string|null>(()=>nativeStorage.get('customer-token',null)),[user,setUser]=useState<Customer|null>(null),[sessionChecking,setSessionChecking]=useState(false),[sessionError,setSessionError]=useState(''),[sessionRevision,setSessionRevision]=useState(0);
 useEffect(()=>{if(!token){setUser(null);setSessionChecking(false);setSessionError('');return}let active=true;setSessionChecking(true);setSessionError('');getMe(token).then(u=>{if(active)setUser(u)}).catch(err=>{if(!active)return;setUser(null);if(err instanceof ApiError && err.status===401){nativeStorage.remove('customer-token');setToken(null)}else setSessionError('Chưa kiểm tra được phiên đăng nhập. Vui lòng kiểm tra kết nối.')}).finally(()=>{if(active)setSessionChecking(false)});return()=>{active=false}},[token,sessionRevision]);
 function startSession(s:Session){nativeStorage.set('customer-token',s.token);setUser(s.user);setSessionError('');setToken(s.token)}
 function logout(){nativeStorage.remove('customer-token');setUser(null);setToken(null);setSessionError('')}
 const activeToken=user&&!sessionChecking?token:null;
 const count=useMemo(()=>cart.reduce((n,l)=>n+l.quantity,0),[cart]);const total=useMemo(()=>cart.reduce((n,l)=>n+l.quantity*l.product.price,0),[cart]);
 async function load(){setLoading(true);setError('');try{setProducts(await getProducts())}catch{setError('Chưa tải được thực đơn. Vui lòng kiểm tra kết nối và thử lại.')}finally{setLoading(false)}}
 useEffect(()=>{void load();void getConfig().then(c=>setOaId(c.oaId)).catch(()=>setOaId(''))},[]);
 function add(line:CartLine){setCart(old=>{const x=old.find(l=>l.key===line.key);return x?old.map(l=>l.key===line.key?{...l,quantity:Math.min(99,l.quantity+line.quantity)}:l):[...old,line]})}
 function delta(key:string,n:number){setCart(old=>old.map(l=>l.key===key?{...l,quantity:Math.min(99,l.quantity+n)}:l).filter(l=>l.quantity>0))}
 async function submit(name:string,phone:string,address:string){
 setNotice('');
 if(token && !activeToken){setNotice('Chưa xác minh được phiên đăng nhập. Vui lòng thử lại trong mục Cá nhân hoặc đăng xuất trước khi đặt đơn.');return}
 if(!name.trim()||name.trim().length>120||!/^\+?[0-9\s()-]{8,20}$/.test(phone.trim())||!address.trim()||address.trim().length>500||!cart.length){setNotice('Vui lòng kiểm tra tên (tối đa 120 ký tự), số điện thoại, địa chỉ (tối đa 500 ký tự) và món đã chọn.');return}
 const quantities=new Map<string,number>();
 cart.forEach(l=>quantities.set(l.product.id,(quantities.get(l.product.id)||0)+l.quantity));
 if(quantities.size>50||[...quantities.values()].some(n=>n>100)){setNotice('Mỗi đơn tối đa 50 món khác nhau và 100 phần mỗi món. Vui lòng điều chỉnh giỏ hàng.');return}
 const notes=cart.filter(l=>l.size!=='Mặc định'||l.topping!=='Không'||l.note).map(l=>`${l.product.name} ×${l.quantity}: ${[l.size!=='Mặc định'?`Cỡ ${l.size}`:'',l.topping!=='Không'?`Thêm ${l.topping}`:'',l.note?`Ghi chú ${l.note}`:''].filter(Boolean).join('; ')}`).join('\n');
 if(notes.length>1000){setNotice('Tổng ghi chú và tùy chọn vượt quá 1.000 ký tự. Vui lòng rút ngắn hoặc chia thành nhiều đơn; không thông tin nào đã được gửi.');return}
 const items=[...quantities].map(([productId,quantity])=>({productId,quantity}));
 setBusy(true);
 try{const result=await placeOrder({customerName:name.trim(),phone:phone.trim(),address:address.trim(),items,...(notes?{note:notes}:{})},activeToken);const order=result?.order??result;if(!(typeof order?.id==='string'&&order.id.trim()))throw Error();const id=order.id.trim();setLastOrder(id);nativeStorage.set('last-order',id);setCart([]);setTab('orders');setNotice('')}
 catch{setNotice('Chưa xác nhận được đơn từ quán. Nếu đã gửi đơn, hãy liên hệ quán kiểm tra trước khi thử lại để tránh trùng đơn. Giỏ hàng vẫn được giữ nguyên.')}
 finally{setBusy(false)}
 }
 return <div className="app-shell"><header className="header"><div className="brand-mark">F</div><div className="brand"><strong>FastFood</strong><span>Đặt món nhanh · giao tận nơi</span></div></header><main className="content">{tab==='menu'&&<Menu products={products} loading={loading} error={error} onRetry={()=>void load()} onSelect={setSelected}/>} {tab==='cart'&&<Cart lines={cart} busy={busy} notice={notice} onDelta={delta} onSubmit={submit} onMenu={()=>setTab('menu')}/>} {tab==='orders'&&<Orders key={lastOrder} lastOrder={lastOrder} token={activeToken}/>} {tab==='profile'&&<Profile oaId={oaId} user={user} hasSession={!!token} sessionChecking={sessionChecking} sessionError={sessionError} onRetry={()=>setSessionRevision(x=>x+1)} onLogin={async(phone,password)=>startSession(await login(phone,password))} onRegister={async(name,phone,password)=>startSession(await register(name,phone,password))} onLogout={logout} onOrders={()=>setTab('orders')}/>}</main>{tab==='menu'&&count>0&&<button className="floating-cart" onClick={()=>setTab('cart')}><span>{count} món · Xem giỏ hàng</span><strong>{money(total)}</strong></button>}<nav className="bottom-nav" aria-label="Điều hướng chính">{([['menu','Thực đơn'],['cart','Giỏ hàng'],['orders','Đơn hàng'],['profile','Cá nhân']] as [Tab,string][]).map(([key,label])=><button key={key} className={tab===key?'active':''} aria-current={tab===key?'page':undefined} onClick={()=>{setTab(key);setNotice('')}}><Icon name={key}/><small>{label}{key==='cart'&&count>0?` · ${count}`:''}</small></button>)}</nav>{selected&&<ProductSheet key={selected.id} product={selected} onClose={()=>setSelected(null)} onAdd={add}/>}</div>;
}
class Boundary extends React.Component<React.PropsWithChildren,{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return{failed:true}} render(){return this.state.failed?<main className="empty"><h1>Ứng dụng gặp trục trặc</h1><button className="primary" onClick={()=>location.reload()}>Tải lại</button></main>:this.props.children}}
createRoot(document.getElementById('app')!).render(<Boundary><App/></Boundary>);
