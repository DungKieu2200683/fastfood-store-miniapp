import {useState} from 'react';
import {CartLine, Product} from '../services/api';
import {Icon} from './Icons';
const money=(n:number)=>`${n.toLocaleString('vi-VN')}đ`;
export function ProductSheet({product,onClose,onAdd}:{product:Product;onClose:()=>void;onAdd:(line:CartLine)=>void}) {
 const [size,setSize]=useState('Mặc định'); const [topping,setTopping]=useState('Không'); const [note,setNote]=useState(''); const [quantity,setQuantity]=useState(1);
 return <div className="overlay" onClick={onClose}><section className="sheet" role="dialog" aria-modal="true" aria-labelledby="product-title" onClick={e=>e.stopPropagation()}>
 <div className="sheet-top"><span className="eyebrow">CHI TIẾT MÓN</span><button className="icon-button" aria-label="Đóng" onClick={onClose}><Icon name="close"/></button></div>
 {product.imageUrl && <img className="sheet-image" src={product.imageUrl} alt={product.name} loading="lazy" referrerPolicy="no-referrer"/>}
 <h2 id="product-title">{product.name}</h2><p className="muted">{product.description}</p><strong>{money(product.price)}</strong>
 <p className="helper">Kích cỡ và món thêm là yêu cầu gửi quán, quán sẽ xác nhận khả năng phục vụ và giá nếu có thay đổi.</p>
 <label className="field">Kích cỡ<select value={size} onChange={e=>setSize(e.target.value)}><option>Mặc định</option><option>Nhỏ</option><option>Vừa</option><option>Lớn</option></select></label>
 <label className="field">Món thêm / topping<input placeholder="Ví dụ: thêm phô mai (không bắt buộc)" value={topping==='Không'?'':topping} onChange={e=>setTopping(e.target.value || 'Không')} maxLength={100}/></label>
 <label className="field">Ghi chú<textarea placeholder="Lưu ý cho quán" value={note} maxLength={300} onChange={e=>setNote(e.target.value)}/></label>
 <div className="sheet-actions"><div className="quantity"><button aria-label="Giảm số lượng" onClick={()=>setQuantity(Math.max(1,quantity-1))}>−</button><span>{quantity}</span><button aria-label="Tăng số lượng" onClick={()=>setQuantity(Math.min(99,quantity+1))}>+</button></div><button className="primary" onClick={()=>{onAdd({key:`${product.id}:${size}:${topping}:${note}`,product,quantity,size,topping,note});onClose();}}>Thêm · {money(product.price*quantity)}</button></div>
 </section></div>;
}
