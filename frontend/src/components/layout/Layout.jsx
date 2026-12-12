import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/', label: 'Dashboard',    icon: '▦' },
  { to: '/applications', label: 'Applications', icon: '📋' },
  { to: '/invoices',     label: 'Invoices',     icon: '🧾' },
  { to: '/vehicles',     label: 'Vehicles',     icon: '🚗' },
  { to: '/customers',    label: 'Customers',    icon: '👥' },
  { to: '/dealerships',  label: 'Dealerships',  icon: '🏢' },
];

const ADMIN_NAV = [{ to: '/staff', label: 'Staff', icon: '🔑' }];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = (user?.name || 'FC').split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase();

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', fontFamily:"'Inter',system-ui,sans-serif" }}>

      {/* ── Dark sidebar ── */}
      <aside style={{
        width:'230px', flexShrink:0, background:'#0d1117',
        display:'flex', flexDirection:'column',
        borderRight:'1px solid rgba(255,255,255,0.06)',
      }}>

        {/* Brand */}
        <div style={{ padding:'20px 18px 16px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{ width:36, height:36, borderRadius:9, background:'linear-gradient(135deg,#3b82f6,#1d4ed8)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:17, flexShrink:0 }}>🚗</div>
          <div>
            <div style={{ color:'#f1f5f9', fontWeight:700, fontSize:15, letterSpacing:'-0.3px' }}>FleetCore</div>
            <div style={{ color:'#334e7a', fontSize:10.5 }}>Licensing CRM</div>
          </div>
        </div>

        {/* Nav links */}
        <nav style={{ flex:1, padding:'14px 10px', overflowY:'auto' }}>
          <div style={{ fontSize:10, fontWeight:600, color:'#2d3a52', textTransform:'uppercase', letterSpacing:'0.8px', padding:'0 8px', marginBottom:8 }}>Navigation</div>
          {[...NAV, ...(user?.role === 'admin' ? ADMIN_NAV : [])].map(({ to, label, icon }) => (
            <NavLink key={to} to={to} end={to==='/'} style={({ isActive }) => ({
              display:'flex', alignItems:'center', gap:10,
              padding:'9px 10px', borderRadius:8, marginBottom:2,
              textDecoration:'none', fontSize:13.5,
              fontWeight: isActive ? 600 : 400,
              color: isActive ? '#93c5fd' : '#7a8399',
              background: isActive ? 'rgba(59,130,246,0.13)' : 'transparent',
              borderLeft: isActive ? '2px solid #3b82f6' : '2px solid transparent',
              transition:'all 0.12s',
            })}>
              <span style={{ fontSize:15, flexShrink:0, width:20, textAlign:'center' }}>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div style={{ padding:'12px 14px', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
            <div style={{ width:34, height:34, borderRadius:'50%', background:'linear-gradient(135deg,#3b82f6,#7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:13, fontWeight:700, flexShrink:0 }}>{initials}</div>
            <div style={{ overflow:'hidden' }}>
              <div style={{ color:'#cbd5e1', fontSize:13, fontWeight:500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.name}</div>
              <div style={{ color:'#3d5070', fontSize:11, textTransform:'capitalize' }}>{user?.role}</div>
            </div>
          </div>
          <button onClick={() => { logout(); navigate('/login'); }} style={{
            width:'100%', padding:'6px 10px', background:'rgba(255,255,255,0.04)',
            border:'1px solid rgba(255,255,255,0.07)', borderRadius:7,
            color:'#4a5578', fontSize:12, cursor:'pointer', fontFamily:'inherit',
            display:'flex', alignItems:'center', gap:6, transition:'all 0.12s',
          }}
            onMouseEnter={e => { e.currentTarget.style.color='#f87171'; e.currentTarget.style.borderColor='rgba(248,113,113,0.3)'; }}
            onMouseLeave={e => { e.currentTarget.style.color='#4a5578'; e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'; }}
          >⏻ Sign out</button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main style={{ flex:1, overflowY:'auto', background:'#f0f2f8' }}>
        {children}
      </main>
    </div>
  );
}