export function Icon({name}:{name:string}) {
 const props = {width:22,height:22,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round' as const,strokeLinejoin:'round' as const,'aria-hidden':true as const};
 if(name==='menu') return <svg {...props}><path d="M3 10 12 3l9 7v10H3zM9 20v-6h6v6"/></svg>;
 if(name==='cart') return <svg {...props}><path d="M3 4h2l2 11h12l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>;
 if(name==='orders') return <svg {...props}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
 if(name==='search') return <svg {...props}><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg>;
 if(name==='close') return <svg {...props}><path d="M5 5l14 14M19 5 5 19"/></svg>;
 return <svg {...props}><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3-7 8-7s8 3 8 7"/></svg>;
}
