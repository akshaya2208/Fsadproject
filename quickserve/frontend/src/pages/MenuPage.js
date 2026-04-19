import React, { useState, useEffect } from 'react';
import { menuAPI, orderAPI, tableAPI } from '../services/api';

export default function MenuPage() {
  const [menu, setMenu] = useState([]);
  const [tables, setTables] = useState([]);
  const [category, setCategory] = useState(null);
  const [cart, setCart] = useState({});
  const [table, setTable] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(false);
  const [orderId, setOrderId] = useState(null);

useEffect(() => {
  Promise.all([
    menuAPI.getAll(),
    tableAPI.getAll()
  ]).then(([menuRes, tableRes]) => {
    setMenu(menuRes.data);
    setTables(tableRes.data);

    setCategory(menuRes.data[0]?.id);
    setTable(tableRes.data[0]?.id?.toString() || '');

    setLoading(false);
  });
}, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600); };

  const addToCart = (item) => {
    setCart(c => ({ ...c, [item.id]: { ...item, qty: (c[item.id]?.qty || 0) + 1 } }));
    showToast(`${item.name} added`);
  };
  const removeFromCart = (id) => {
    setCart(c => { const n = {...c}; if (n[id]?.qty > 1) n[id] = {...n[id], qty: n[id].qty-1}; else delete n[id]; return n; });
  };

  const cartItems = Object.values(cart).filter(x => x.qty > 0);
  const cartTotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);

  const allItems = menu.flatMap(c => c.items || []);
  const currentCat = menu.find(c => c.id === category);
  const displayItems = search
    ? allItems.filter(i => i.name.toLowerCase().includes(search.toLowerCase()))
    : currentCat?.items || [];

  const placeOrder = async () => {
    setOrdering(true);
    try {
      const res = await orderAPI.create({
        table_id: parseInt(table),
        items: cartItems.map(i => ({ menu_item_id: i.id, quantity: i.qty })),
      });
      setOrderId(res.data.order_number);
      setCart({});
      setModal(false);
      showToast(`Order ${res.data.order_number} placed! 🍴`);
    } catch (err) {
      showToast('Failed to place order. Try again.');
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return <div style={{textAlign:'center',padding:'4rem',color:'#888'}}>Loading menu...</div>;

  return (
    <div style={{display:'flex',minHeight:'calc(100vh - 60px)'}}>
      {/* Sidebar */}
      <aside style={{width:200,background:'#fff',borderRight:'1px solid #ece8e0',padding:'1rem',flexShrink:0}}>
        <p style={{fontSize:11,fontWeight:500,color:'#888',textTransform:'uppercase',letterSpacing:1,marginBottom:8,paddingLeft:4}}>Categories</p>
        {menu.map(cat => (
          <button key={cat.id} onClick={() => { setCategory(cat.id); setSearch(''); }}
            style={{width:'100%',textAlign:'left',padding:'8px 12px',borderRadius:8,border:'none',cursor:'pointer',
              fontFamily:'DM Sans,sans-serif',fontSize:14,marginBottom:2,transition:'all 0.15s',
              background: category === cat.id && !search ? '#fdf3e3' : 'transparent',
              color: category === cat.id && !search ? '#8b5e00' : '#555',
              fontWeight: category === cat.id && !search ? 500 : 400}}>
            <span style={{marginRight:8}}>{cat.icon}</span>{cat.name}
          </button>
        ))}
      </aside>

      {/* Menu Grid */}
      <div style={{flex:1,padding:'1.5rem',overflowY:'auto'}}>
        <input placeholder="Search dishes..." value={search} onChange={e => setSearch(e.target.value)}
          style={{width:'100%',padding:'9px 14px',borderRadius:10,border:'1px solid #ddd',
            fontSize:14,fontFamily:'DM Sans,sans-serif',marginBottom:'1rem',background:'#fff'}} />
        {!search && <><h2 style={{fontFamily:"'Playfair Display',serif",fontSize:22,marginBottom:4}}>{currentCat?.name}</h2>
          <p style={{color:'#888',fontSize:13,marginBottom:'1.5rem'}}>{displayItems.length} dishes available</p></>}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))',gap:16}}>
          {displayItems.map(item => {
            const qty = cart[item.id]?.qty || 0;
            return (
              <div key={item.id} style={{background:'#fff',borderRadius:12,overflow:'hidden',border:'1px solid #ece8e0',transition:'all 0.2s'}}>
                <div style={{height:130,background:'linear-gradient(135deg,#fdf3e3,#f5e6c8)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:44}}>{item.emoji}</div>
                <div style={{padding:12}}>
                  <div style={{fontWeight:500,fontSize:15,marginBottom:4}}>{item.name}</div>
                  <div style={{fontSize:12,color:'#888',marginBottom:8,lineHeight:1.5}}>{item.description}</div>
                  <div style={{marginBottom:8}}>
                    {item.is_veg && <span style={{background:'#eaf3de',color:'#3b6d11',padding:'2px 8px',borderRadius:12,fontSize:11,fontWeight:500,marginRight:4}}>Veg</span>}
                    {item.is_spicy && <span style={{background:'#fcebeb',color:'#a32d2d',padding:'2px 8px',borderRadius:12,fontSize:11,fontWeight:500,marginRight:4}}>Spicy</span>}
                    {item.is_popular && <span style={{background:'#faeeda',color:'#854f0b',padding:'2px 8px',borderRadius:12,fontSize:11,fontWeight:500}}>Popular</span>}
                  </div>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                    <span style={{fontWeight:500,fontSize:16,color:'#8b5e00'}}>₹{item.price}</span>
                    {qty === 0 ? (
                      <button onClick={() => addToCart(item)}
                        style={{width:28,height:28,borderRadius:'50%',background:'#1a1208',color:'#f5e6c8',border:'none',cursor:'pointer',fontSize:18,display:'flex',alignItems:'center',justifyContent:'center'}}>+</button>
                    ) : (
                      <div style={{display:'flex',alignItems:'center',gap:8}}>
                        <button onClick={() => removeFromCart(item.id)} style={{width:26,height:26,borderRadius:'50%',background:'#f5f2ec',border:'1px solid #ddd',cursor:'pointer',fontSize:14,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:500}}>−</button>
                        <span style={{fontWeight:500,minWidth:16,textAlign:'center'}}>{qty}</span>
                        <button onClick={() => addToCart(item)} style={{width:26,height:26,borderRadius:'50%',background:'#f5f2ec',border:'1px solid #ddd',cursor:'pointer',fontSize:14,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:500}}>+</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cart */}
      <div style={{width:280,background:'#fff',borderLeft:'1px solid #ece8e0',display:'flex',flexDirection:'column'}}>
        <div style={{padding:'1rem 1.25rem',fontFamily:"'Playfair Display',serif",fontSize:18,borderBottom:'1px solid #ece8e0'}}>
          Your Order {cartCount > 0 && <span style={{background:'#e74c3c',color:'#fff',borderRadius:'50%',width:18,height:18,fontSize:11,display:'inline-flex',alignItems:'center',justifyContent:'center',marginLeft:4}}>{cartCount}</span>}
        </div>
        <div style={{flex:1,overflowY:'auto',padding:'1rem'}}>
          {cartItems.length === 0 && <div style={{textAlign:'center',color:'#aaa',padding:'2rem 0',fontSize:13}}>Add items to start your order</div>}
          {cartItems.map(item => (
            <div key={item.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 0',borderBottom:'1px solid #f0ede8'}}>
              <div>
                <div style={{fontSize:14,fontWeight:500,marginBottom:2}}>{item.name}</div>
                <div style={{fontSize:12,color:'#888'}}>₹{item.price} × {item.qty}</div>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:6}}>
                <button onClick={() => removeFromCart(item.id)} style={{width:24,height:24,borderRadius:'50%',background:'#f5f2ec',border:'1px solid #ddd',cursor:'pointer',fontSize:13,display:'flex',alignItems:'center',justifyContent:'center'}}>−</button>
                <span style={{fontSize:14,fontWeight:500,minWidth:14,textAlign:'center'}}>{item.qty}</span>
                <button onClick={() => addToCart(item)} style={{width:24,height:24,borderRadius:'50%',background:'#f5f2ec',border:'1px solid #ddd',cursor:'pointer',fontSize:13,display:'flex',alignItems:'center',justifyContent:'center'}}>+</button>
              </div>
            </div>
          ))}
        </div>
        <div style={{padding:'1rem 1.25rem',borderTop:'1px solid #ece8e0'}}>
          <select value={table} onChange={e => setTable(e.target.value)}
            style={{width:'100%',padding:'8px 10px',borderRadius:8,border:'1px solid #ddd',fontFamily:'DM Sans,sans-serif',fontSize:14,marginBottom:10,background:'#faf8f5'}}>
            {tables.map(t => <option key={t.id} value={t.id}>Table {t.table_number}</option>)}
          </select>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:12,fontWeight:500}}>
            <span>Total</span><span style={{fontSize:18,color:'#8b5e00'}}>₹{cartTotal}</span>
          </div>
          <button onClick={() => setModal(true)} disabled={cartItems.length === 0}
            style={{width:'100%',padding:12,background:'#1a1208',color:'#f5e6c8',border:'none',borderRadius:10,fontFamily:'DM Sans,sans-serif',fontSize:15,fontWeight:500,cursor:cartItems.length?'pointer':'not-allowed',opacity:cartItems.length?1:0.5}}>
            Place Order
          </button>
          {orderId && <div style={{marginTop:10,fontSize:13,color:'#3b6d11',textAlign:'center'}}>Last order: {orderId} ✓</div>}
        </div>
      </div>

      {/* Confirm Modal */}
      {modal && (
        <div onClick={() => setModal(false)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.45)',zIndex:200,display:'flex',alignItems:'center',justifyContent:'center'}}>
          <div onClick={e => e.stopPropagation()} style={{background:'#fff',borderRadius:16,padding:'1.5rem',width:360,maxWidth:'90vw'}}>
            <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:20,marginBottom:'0.25rem'}}>Confirm Order</h3>
            <p style={{fontSize:13,color:'#888',marginBottom:12}}>Table {tables.find(t=>t.id===parseInt(table))?.table_number}</p>
            {cartItems.map(i => (
              <div key={i.id} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',fontSize:14,borderBottom:'1px solid #f0ede8'}}>
                <span>{i.name} ×{i.qty}</span><span>₹{i.price*i.qty}</span>
              </div>
            ))}
            <div style={{display:'flex',justifyContent:'space-between',fontWeight:500,fontSize:16,marginTop:10}}>
              <span>Total</span><span style={{color:'#8b5e00'}}>₹{cartTotal}</span>
            </div>
            <div style={{display:'flex',gap:8,marginTop:'1rem'}}>
              <button onClick={() => setModal(false)} style={{flex:1,padding:10,borderRadius:8,background:'#f5f2ec',border:'1px solid #ddd',cursor:'pointer',fontFamily:'DM Sans,sans-serif',fontSize:14}}>Cancel</button>
              <button onClick={placeOrder} disabled={ordering} style={{flex:1,padding:10,borderRadius:8,background:'#1a1208',color:'#f5e6c8',border:'none',cursor:'pointer',fontFamily:'DM Sans,sans-serif',fontSize:14,fontWeight:500}}>
                {ordering ? 'Placing...' : 'Confirm Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div style={{position:'fixed',bottom:24,left:'50%',transform:'translateX(-50%)',background:'#1a1208',color:'#f5e6c8',padding:'10px 24px',borderRadius:24,fontSize:14,zIndex:999}}>
          {toast}
        </div>
      )}
    </div>
  );
}
