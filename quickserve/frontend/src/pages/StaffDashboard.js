import React, { useState, useEffect, useCallback } from 'react';
import { orderAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { connectSocket, onOrderStatusUpdate, onNewOrder } from '../services/socket';

const STATUS_NEXT = { pending:'preparing', preparing:'ready', ready:'delivered' };
const STATUS_COLORS = {
  pending: { bg:'#faeeda', color:'#854f0b' },
  preparing: { bg:'#e6f1fb', color:'#185fa5' },
  ready: { bg:'#eaf3de', color:'#3b6d11' },
  delivered: { bg:'#f1efe8', color:'#5f5e5a' },
  cancelled: { bg:'#fcebeb', color:'#a32d2d' },
};

export default function StaffDashboard() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({});
  const [view, setView] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    try {
      const [ordersRes, statsRes] = await Promise.all([orderAPI.getAll(), orderAPI.getStats()]);
      setOrders(ordersRes.data.data);
      setStats(statsRes.data.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchOrders();
    connectSocket();
    const unsubStatus = onOrderStatusUpdate(() => fetchOrders());
    const unsubNew = onNewOrder(() => fetchOrders());
    const interval = setInterval(fetchOrders, 30000);
    return () => { unsubStatus(); unsubNew(); clearInterval(interval); };
  }, [fetchOrders]);

  const advanceStatus = async (orderId, currentStatus) => {
    const nextStatus = STATUS_NEXT[currentStatus];
    if (!nextStatus) return;
    try {
      await orderAPI.updateStatus(orderId, nextStatus);
      setOrders(os => os.map(o => o.id === orderId ? { ...o, status: nextStatus } : o));
    } catch (err) { alert('Failed to update status'); }
  };

  const displayOrders = view === 'kitchen'
    ? orders.filter(o => ['pending','preparing'].includes(o.status))
    : orders;

  return (
    <div style={{minHeight:'100vh',background:'#faf8f5'}}>
      {/* Header */}
      <header style={{background:'#1a1208',color:'#f5e6c8',padding:'0 2rem',display:'flex',alignItems:'center',justifyContent:'space-between',height:60}}>
        <span style={{fontFamily:"'Playfair Display',serif",fontSize:22}}>Spice Route — Staff</span>
        <div style={{display:'flex',alignItems:'center',gap:16}}>
          <span style={{fontSize:13,color:'#c9a96e'}}>{user?.name} ({user?.role})</span>
          <button onClick={logout} style={{background:'transparent',border:'1px solid #c9a96e',color:'#c9a96e',padding:'5px 14px',borderRadius:20,cursor:'pointer',fontSize:13,fontFamily:'DM Sans,sans-serif'}}>Logout</button>
        </div>
      </header>

      <div style={{padding:'1.5rem'}}>
        {/* Stats */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))',gap:12,marginBottom:'1.5rem'}}>
          {[
            { label:'Total Orders', value: stats.total_orders || 0, color:'#1a1208' },
            { label:'Pending', value: stats.pending || 0, color:'#854f0b' },
            { label:'Preparing', value: stats.preparing || 0, color:'#185fa5' },
            { label:"Today's Revenue", value: `₹${Math.round(stats.revenue || 0)}`, color:'#3b6d11' },
          ].map(s => (
            <div key={s.label} style={{background:'#fff',borderRadius:10,border:'1px solid #ece8e0',padding:'1rem'}}>
              <div style={{fontSize:11,color:'#888',textTransform:'uppercase',letterSpacing:0.5,marginBottom:4}}>{s.label}</div>
              <div style={{fontSize:24,fontWeight:500,fontFamily:"'Playfair Display',serif",color:s.color}}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* View Toggle */}
        <div style={{display:'flex',gap:8,marginBottom:'1.5rem'}}>
          {['all','kitchen'].map(v => (
            <button key={v} onClick={() => setView(v)}
              style={{padding:'7px 16px',borderRadius:8,border:'1px solid #ddd',cursor:'pointer',
                fontFamily:'DM Sans,sans-serif',fontSize:13,fontWeight:500,
                background: view===v ? '#1a1208' : '#fff',
                color: view===v ? '#f5e6c8' : '#555',
                borderColor: view===v ? '#1a1208' : '#ddd'}}>
              {v === 'all' ? 'All Orders' : 'Kitchen View'}
            </button>
          ))}
          <button onClick={fetchOrders} style={{padding:'7px 16px',borderRadius:8,border:'1px solid #ddd',cursor:'pointer',fontFamily:'DM Sans,sans-serif',fontSize:13,background:'#fff',color:'#555'}}>
            Refresh
          </button>
        </div>

        {loading && <div style={{textAlign:'center',color:'#aaa',padding:'3rem'}}>Loading orders...</div>}
        {!loading && displayOrders.length === 0 && (
          <div style={{textAlign:'center',color:'#aaa',padding:'3rem',fontSize:14}}>No orders to display</div>
        )}

        {displayOrders.map(order => {
          const sc = STATUS_COLORS[order.status] || STATUS_COLORS.pending;
          const next = STATUS_NEXT[order.status];
          return (
            <div key={order.id} style={{background:'#fff',borderRadius:12,border:'1px solid #ece8e0',padding:'1rem 1.25rem',marginBottom:12}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                <div>
                  <span style={{fontWeight:500,fontSize:15}}>{order.order_number}</span>
                  <span style={{marginLeft:8,fontSize:13,color:'#888'}}>· Table {order.table_number}</span>
                  {order.customer_name && <span style={{marginLeft:8,fontSize:13,color:'#888'}}>· {order.customer_name}</span>}
                </div>
                <span style={{padding:'3px 10px',borderRadius:12,fontSize:12,fontWeight:500,background:sc.bg,color:sc.color}}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
              <div style={{fontSize:13,color:'#666',marginBottom:8}}>
                {(order.items || []).map(i => `${i.name} ×${i.quantity}`).join(' · ')}
              </div>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <span style={{fontSize:14,fontWeight:500}}>₹{order.total_amount} · {new Date(order.created_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span>
                {next && (
                  <button onClick={() => advanceStatus(order.id, order.status)}
                    style={{padding:'5px 14px',borderRadius:8,border:'1px solid #1a1208',background:'transparent',fontSize:12,fontWeight:500,cursor:'pointer',fontFamily:'DM Sans,sans-serif',transition:'all 0.15s'}}>
                    Mark {next.charAt(0).toUpperCase() + next.slice(1)}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
