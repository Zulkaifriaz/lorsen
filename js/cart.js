const Cart = {
  key:'lorsen-cart',
  get(){ try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch(e){ return []; } },
  save(c){ try { localStorage.setItem(this.key, JSON.stringify(c)); } catch(e){} window.dispatchEvent(new Event('cart:change')); },
  add(id, qty = 1){ const c=this.get(), i=c.find(x=>x.id===id); i ? i.qty+=qty : c.push({id,qty}); this.save(c); },
  setQty(id, qty){ let c=this.get(); const i=c.find(x=>x.id===id); if(!i) return; i.qty=qty; c=c.filter(x=>x.qty>0); this.save(c); },
  remove(id){ this.save(this.get().filter(x=>x.id!==id)); },
  items(){ return this.get().map(x=>({...PRODUCTS.find(p=>p.id===x.id), qty:x.qty})).filter(x=>x.name); },
  count(){ return this.items().reduce((a,x)=>a+x.qty,0); },
  total(){ return this.items().reduce((a,x)=>a+x.qty*x.price,0); }
};
const money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
