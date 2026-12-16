export type Product = { id: string; name: string; description: string; price: number; category: string; emoji: string; popular?: boolean };
export const demoProducts: Product[] = [
  { id: 'burger-classic', name: 'Burger bò phô mai', description: 'Bò áp chảo, phô mai cheddar, rau tươi và sốt nhà làm.', price: 59000, category: 'Burger', emoji: '🍔', popular: true },
  { id: 'burger-crispy', name: 'Burger gà giòn', description: 'Gà giòn rụm, xà lách và sốt mayo tiêu đen.', price: 49000, category: 'Burger', emoji: '🍗' },
  { id: 'chicken-box', name: 'Gà giòn 3 miếng', description: 'Gà tẩm ướp đậm vị, chiên vàng giòn.', price: 79000, category: 'Gà', emoji: '🍗', popular: true },
  { id: 'fries', name: 'Khoai tây chiên', description: 'Khoai tây vàng giòn, rắc muối nhẹ.', price: 29000, category: 'Ăn kèm', emoji: '🍟' },
  { id: 'nuggets', name: 'Gà viên 6 miếng', description: 'Gà viên mềm mọng, dùng kèm sốt.', price: 39000, category: 'Ăn kèm', emoji: '🍢' },
  { id: 'cola', name: 'Coca-Cola', description: 'Lon 330ml ướp lạnh.', price: 18000, category: 'Đồ uống', emoji: '🥤' },
  { id: 'tea', name: 'Trà đào', description: 'Trà thanh mát, đào miếng thơm nhẹ.', price: 25000, category: 'Đồ uống', emoji: '🧋' },
  { id: 'combo', name: 'Combo no nê', description: 'Burger bò, khoai chiên và nước uống.', price: 89000, category: 'Combo', emoji: '🍱', popular: true },
];
export function mapProducts(data: any): Product[] {
  const rows = Array.isArray(data) ? data : data?.products;
  if (!Array.isArray(rows)) return [];
  return rows.map((x: any, i: number) => ({
    id: String(x.id ?? x.productId ?? `product-${i}`), name: String(x.name ?? x.title ?? 'Món ăn'),
    description: String(x.description ?? ''), price: Number(x.price ?? 0), category: String(x.category ?? 'Món ngon'),
    emoji: String(x.emoji ?? '🍽️'), popular: Boolean(x.popular),
  })).filter((x: Product) => x.id && Number.isFinite(x.price) && x.price >= 0);
}
