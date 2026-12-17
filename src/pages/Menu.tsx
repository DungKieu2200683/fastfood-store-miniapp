import {useMemo,useState} from 'react';
import {Product} from '../services/api';
import {Icon} from '../components/Icons';
const money=(n:number)=>`${n.toLocaleString('vi-VN')}đ`;
export function Menu({products,loading,error,onRetry,onSelect}:{products:Product[];loading:boolean;error:string;onRetry:()=>void;onSelect:(p:Product)=>void}) {
 const [category,setCategory]=useState('Tất cả');const [query,setQuery]=useState('');
 const categories=useMemo(()=>['Tất cả',...new Set(products.map(p=>p.category))],[products]);
 const visible=products.filter(p=>(category==='Tất cả'||p.category===category)&&p.name.toLowerCase().includes(query.trim().toLowerCase()));
 return <><section className="welcome"><span className="eyebrow">BỮA NGON HÔM NAY</span><h1>Món ngon,<br/>đến thật nhanh.</h1><p>Chọn món yêu thích, quán lo phần còn lại.</p></section>
 <div className="section-heading"><div><span className="eyebrow">THỰC ĐƠN</span><h2>Chọn món ngon</h2></div>{loading&&<span className="muted">Đang tải…</span>}</div>
 {error&&<div className="notice" role="status">{error} <button className="text-button" onClick={onRetry}>Thử lại</button></div>}
 <label className="search"><Icon name="search"/><input placeholder="Bạn muốn ăn gì?" aria-label="Tìm món ăn" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 <div className="categories" role="tablist" aria-label="Danh mục món ăn">{categories.map(c=><button role="tab" aria-selected={category===c} className={category===c?'active':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
 <div>{visible.map(p=><article className="product" key={p.id}><button className="product-image-button" aria-label={`Xem ${p.name}`} onClick={()=>onSelect(p)}>{p.imageUrl?<img src={p.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer"/>:<span className="image-empty">Chưa có ảnh</span>}</button><button className="product-copy" onClick={()=>onSelect(p)}><h3>{p.name}</h3><p>{p.description}</p><strong>{money(p.price)}</strong></button><button className="add" aria-label={`Chọn ${p.name}`} onClick={()=>onSelect(p)}>+</button></article>)}{!loading&&!error&&!visible.length&&<div className="empty">{products.length?'Không tìm thấy món phù hợp.':'Thực đơn hiện chưa có món. Vui lòng quay lại sau.'}</div>}</div></>;
}
