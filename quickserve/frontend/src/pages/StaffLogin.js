import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function StaffLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.staffLogin(form);
      login(res.data.token, res.data.user);
      navigate('/staff/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.logo}>Spice Route</h1>
        <p style={styles.sub}>Staff Portal</p>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input style={styles.input} type="email" value={form.email}
              onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input style={styles.input} type="password" value={form.password}
              onChange={e => setForm({...form, password: e.target.value})} required />
          </div>
          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight:'100vh', background:'#faf8f5', display:'flex', alignItems:'center', justifyContent:'center' },
  card: { background:'#fff', borderRadius:16, padding:'2.5rem', width:360, boxShadow:'0 4px 24px rgba(0,0,0,0.08)' },
  logo: { fontFamily:"'Playfair Display',serif", fontSize:28, textAlign:'center', marginBottom:4, color:'#1a1208' },
  sub: { textAlign:'center', color:'#888', fontSize:14, marginBottom:'1.5rem' },
  error: { background:'#fcebeb', color:'#a32d2d', padding:'10px 14px', borderRadius:8, fontSize:14, marginBottom:'1rem' },
  field: { marginBottom:'1rem' },
  label: { display:'block', fontSize:13, fontWeight:500, color:'#555', marginBottom:4 },
  input: { width:'100%', padding:'10px 12px', borderRadius:8, border:'1px solid #ddd', fontSize:14, fontFamily:'DM Sans,sans-serif', boxSizing:'border-box' },
  btn: { width:'100%', padding:12, background:'#1a1208', color:'#f5e6c8', border:'none', borderRadius:10, fontSize:15, fontWeight:500, cursor:'pointer', fontFamily:'DM Sans,sans-serif', marginTop:8 },
  hint: { fontSize:12, color:'#bbb', textAlign:'center', marginTop:'1rem' }
};
