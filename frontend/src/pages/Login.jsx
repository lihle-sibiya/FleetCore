import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';

export default function Login() {
  const [form, setForm] = useState({ email:'', password:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async () => {
    if (!form.email || !form.password) return setError('Please enter email and password');
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/login', form);
      login(data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  const inp = { width:'100%', padding:'11px 14px', fontSize:14, border:'1.5px solid #d1d5db', borderRadius:9, outline:'none', background:'#fff', color:'#111827', fontFamily:'inherit', boxSizing:'border-box' };

  return (
    <div style={{ display:'flex', minHeight:'100vh', fontFamily:"'Inter',system-ui,sans-serif" }}>

      {/* Left panel */}
      <div style={{ flex:'0 0 480px', background:'linear-gradient(160deg,#0d1117 0%,#111827 50%,#0c1a2e 100%)', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:48, position:'relative', overflow:'hidden' }}>
        {/* Grid overlay */}
        <div style={{ position:'absolute', inset:0, opacity:0.04, backgroundImage:'linear-gradient(rgba(59,130,246,1) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,1) 1px,transparent 1px)', backgroundSize:'44px 44px' }} />
        {/* Glow */}
        <div style={{ position:'absolute', bottom:'15%', left:-80, width:300, height:300, background:'radial-gradient(circle,rgba(59,130,246,0.2) 0%,transparent 70%)', pointerEvents:'none' }} />

        <div style={{ position:'relative' }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:56 }}>
            <div style={{ width:42, height:42, borderRadius:11, background:'linear-gradient(135deg,#3b82f6,#1d4ed8)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>🚗</div>
            <div>
              <div style={{ color:'#f1f5f9', fontWeight:700, fontSize:18, letterSpacing:'-0.3px' }}>FleetCore</div>
              <div style={{ color:'#334e7a', fontSize:12 }}>Licensing & Registration CRM</div>
            </div>
          </div>

          <h1 style={{ color:'#f1f5f9', fontSize:34, fontWeight:700, lineHeight:1.15, letterSpacing:'-0.5px', marginBottom:16 }}>
            Manage licensing.<br/>
            <span style={{ color:'#60a5fa' }}>Without the paperwork.</span>
          </h1>
          <p style={{ color:'#4b6585', fontSize:15, lineHeight:1.7, maxWidth:320 }}>
            Process vehicle registrations, ownership transfers, and invoices — all in one place.
          </p>
        </div>

        <div style={{ position:'relative' }}>
          {[
            ['📋','Track applications end-to-end'],
            ['📄','Generate & send PDF invoices with VAT'],
            ['🏢','Manage dealerships & private clients'],
            ['🚗','Vehicle registration & ownership transfers'],
          ].map(([icon, text]) => (
            <div key={text} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:13 }}>
              <div style={{ width:34, height:34, borderRadius:8, background:'rgba(59,130,246,0.1)', border:'1px solid rgba(59,130,246,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, flexShrink:0 }}>{icon}</div>
              <span style={{ color:'#7a90aa', fontSize:13.5 }}>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:48, background:'#f0f2f8' }}>
        <div style={{ width:'100%', maxWidth:400 }}>
          <h2 style={{ fontSize:26, fontWeight:700, color:'#111827', marginBottom:6, letterSpacing:'-0.4px' }}>Sign in</h2>
          <p style={{ color:'#6b7280', fontSize:14, marginBottom:32 }}>Welcome back. Enter your credentials to continue.</p>

          {error && (
            <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:9, padding:'11px 14px', marginBottom:20, color:'#b91c1c', fontSize:13.5, display:'flex', gap:8, alignItems:'center' }}>
              ⚠ {error}
            </div>
          )}

          <div style={{ marginBottom:18 }}>
            <label style={{ display:'block', fontSize:13, fontWeight:500, color:'#374151', marginBottom:6 }}>Email address</label>
            <input {...{type:'email', value:form.email, placeholder:'admin@fleetcore.co.za', style:inp,
              onChange:e => setForm(f=>({...f,email:e.target.value})),
              onKeyDown:e => e.key==='Enter' && submit(),
              onFocus:e => e.target.style.borderColor='#3b82f6',
              onBlur:e => e.target.style.borderColor='#d1d5db',
            }} />
          </div>

          <div style={{ marginBottom:28 }}>
            <label style={{ display:'block', fontSize:13, fontWeight:500, color:'#374151', marginBottom:6 }}>Password</label>
            <input {...{type:'password', value:form.password, placeholder:'••••••••', style:inp,
              onChange:e => setForm(f=>({...f,password:e.target.value})),
              onKeyDown:e => e.key==='Enter' && submit(),
              onFocus:e => e.target.style.borderColor='#3b82f6',
              onBlur:e => e.target.style.borderColor='#d1d5db',
            }} />
          </div>

          <button onClick={submit} disabled={loading} style={{
            width:'100%', padding:'12px', background: loading?'#93c5fd':'#3b82f6', color:'#fff',
            border:'none', borderRadius:9, fontSize:14, fontWeight:600, cursor: loading?'not-allowed':'pointer',
            fontFamily:'inherit', letterSpacing:'0.1px', transition:'background 0.15s',
          }}
            onMouseEnter={e => { if(!loading) e.currentTarget.style.background='#2563eb'; }}
            onMouseLeave={e => { if(!loading) e.currentTarget.style.background='#3b82f6'; }}
          >{loading ? 'Signing in…' : 'Sign in →'}</button>

          <div style={{ marginTop:28, padding:16, background:'#fff', border:'1px solid #e5e7eb', borderRadius:11 }}>
            <div style={{ fontSize:11, fontWeight:600, color:'#374151', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.5px' }}>Demo credentials</div>
            <div style={{ fontSize:13, color:'#6b7280', lineHeight:2 }}>
              <div>Admin: <span style={{ color:'#3b82f6', fontFamily:'monospace' }}>admin@fleetcore.co.za</span></div>
              <div>Clerk: <span style={{ color:'#3b82f6', fontFamily:'monospace' }}>clerk@fleetcore.co.za</span></div>
              <div style={{ marginTop:4 }}>Password: <span style={{ fontFamily:'monospace', background:'#f3f4f6', padding:'1px 7px', borderRadius:4 }}>Demo1234!</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
