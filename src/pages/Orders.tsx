import {useState} from 'react';
import {getOrder,Order} from '../services/api';
const statuses:Record<string,string>={'pending':'Đã tiếp nhận','Mới nhận':'Đã tiếp nhận','Đang chuẩn bị':'Đang chuẩn bị','Đang giao':'Đang giao','Hoàn thành':'Đã giao','Đã hủy':'Đã hủy'};
export function Orders({lastOrder}:{lastOrder:string}) {
 const [id,setId]=useState(lastOrder),[order,setOrder]=useState<Order|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function lookup(e:React.FormEvent){e.preventDefault();if(!id.trim())return;setBusy(true);setError('');try{const r=await getOrder(id.trim());const o=r.order??r; if(!o.id)throw Error();setOrder({id:String(o.id),status:o.status??o.orderStatus,createdAt:o.createdAt});}catch{setOrder(null);setError('Không tìm thấy đơn hoặc chưa kết nối được. Vui lòng kiểm tra mã đơn.');}finally{setBusy(false)}}
 return <><div className="page-title"><span className="eyebrow">CẬP NHẬT ĐƠN</span><h1>Theo dõi đơn hàng</h1><p>Nhập mã đơn để xem tiến độ.</p></div><form onSubmit={lookup}><label className="field">Mã đơn hàng<input required placeholder="Nhập mã đơn" value={id} onChange={e=>setId(e.target.value)}/></label><button className="primary full" disabled={busy}>{busy?'Đang tra cứu…':'Tra cứu'}</button></form>{error&&<p className="notice" role="status">{error}</p>}{order&&<section className="order-status"><span className="eyebrow">MÃ ĐƠN · {order.id}</span><h2>{statuses[order.status??'']??order.status??'Đang cập nhật'}</h2><p>Trạng thái mới nhất của đơn hàng từ quán.</p></section>}</>;
}
