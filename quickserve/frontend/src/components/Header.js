import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Header() {
  const location = useLocation();
  return (
    <header style={{
      background: '#1a1208', color: '#f5e6c8',
      padding: '0 2rem', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', height: 60, position: 'sticky', top: 0, zIndex: 100
    }}>
      <Link to="/" style={{fontFamily:"'Playfair Display',serif", fontSize: 22, color: '#f5e6c8', textDecoration: 'none'}}>
        Spice Route
      </Link>
      <nav style={{display:'flex', gap:4}}>
        <Link to="/" style={{
          padding: '6px 16px', borderRadius: 20, textDecoration: 'none', fontSize: 13, fontWeight: 500,
          background: location.pathname === '/' ? '#c9a96e' : 'transparent',
          color: location.pathname === '/' ? '#1a1208' : '#c9a96e'
        }}>Menu</Link>
        <Link to="/staff/login" style={{
          padding: '6px 16px', borderRadius: 20, textDecoration: 'none', fontSize: 13, fontWeight: 500,
          background: location.pathname.startsWith('/staff') ? '#c9a96e' : 'transparent',
          color: location.pathname.startsWith('/staff') ? '#1a1208' : '#c9a96e'
        }}>Staff</Link>
      </nav>
    </header>
  );
}
