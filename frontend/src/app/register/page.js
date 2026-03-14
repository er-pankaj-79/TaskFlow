'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { Eye, EyeOff, AlertCircle, Zap, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name:'', email:'', password:'' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = (p) => {
    if (!p) return 0;
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };
  const s = strength(form.password);
  const sLabel = ['','Weak','Fair','Good','Strong','Excellent'][s];
  const sColor = ['','#ef4444','#f97316','#eab308','#22c55e','#16a34a'][s];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      router.push('/dashboard');
    } catch (err) {
      const errs = err.response?.data?.errors;
      setError(errs?.[0]?.message || err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      padding:'24px', background:'#f8f7ff',
      backgroundImage:`radial-gradient(ellipse at 15% 50%, rgba(139,92,246,0.10) 0%, transparent 55%),
        radial-gradient(ellipse at 85% 20%, rgba(99,102,241,0.10) 0%, transparent 55%),
        radial-gradient(ellipse at 55% 85%, rgba(168,85,247,0.07) 0%, transparent 50%)`
    }}>
      <div style={{ position:'fixed', inset:0, overflow:'hidden', pointerEvents:'none', zIndex:0 }}>
        <div style={{ position:'absolute', top:'-80px', right:'-80px', width:'340px', height:'340px', background:'radial-gradient(circle, rgba(167,139,250,0.18) 0%, transparent 70%)', borderRadius:'50%' }} />
        <div style={{ position:'absolute', bottom:'-80px', left:'-80px', width:'300px', height:'300px', background:'radial-gradient(circle, rgba(129,140,248,0.15) 0%, transparent 70%)', borderRadius:'50%' }} />
      </div>

      <div className="animate-fade-in" style={{ width:'100%', maxWidth:'420px', position:'relative', zIndex:1 }}>
        <div style={{ textAlign:'center', marginBottom:'32px' }}>
          <div style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:'54px', height:'54px', background:'linear-gradient(135deg, #8b5cf6, #7c3aed)', borderRadius:'16px', marginBottom:'16px', boxShadow:'0 8px 24px rgba(124,58,237,0.30)' }}>
            <Zap style={{ width:'27px', height:'27px', color:'white', fill:'white' }} />
          </div>
          <h1 style={{ fontFamily:'Syne, sans-serif', fontSize:'28px', fontWeight:'800', color:'#1e1b4b', letterSpacing:'-0.5px', marginBottom:'6px' }}>Create account</h1>
          <p style={{ color:'#7c6faa', fontSize:'14px' }}>Get started with TaskFlow for free</p>
        </div>

        <div className="auth-card" style={{ padding:'36px' }}>
          {error && (
            <div style={{ display:'flex', alignItems:'center', gap:'10px', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'12px', padding:'12px 16px', marginBottom:'20px' }}>
              <AlertCircle style={{ width:'16px', height:'16px', color:'#ef4444', flexShrink:0 }} />
              <p style={{ color:'#dc2626', fontSize:'13px' }}>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom:'18px' }}>
              <label style={{ display:'block', fontSize:'12px', fontWeight:'600', color:'#4c3d8f', marginBottom:'8px', letterSpacing:'0.05em', textTransform:'uppercase' }}>Full name</label>
              <input type="text" className="input-field" placeholder="Jane Doe" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} required minLength={2} autoFocus />
            </div>

            <div style={{ marginBottom:'18px' }}>
              <label style={{ display:'block', fontSize:'12px', fontWeight:'600', color:'#4c3d8f', marginBottom:'8px', letterSpacing:'0.05em', textTransform:'uppercase' }}>Email address</label>
              <input type="email" className="input-field" placeholder="you@example.com" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} required />
            </div>

            <div style={{ marginBottom:'24px' }}>
              <label style={{ display:'block', fontSize:'12px', fontWeight:'600', color:'#4c3d8f', marginBottom:'8px', letterSpacing:'0.05em', textTransform:'uppercase' }}>Password</label>
              <div style={{ position:'relative' }}>
                <input type={showPass?'text':'password'} className="input-field" placeholder="Min. 6 characters" value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))} required minLength={6} style={{ paddingRight:'44px' }} />
                <button type="button" onClick={()=>setShowPass(p=>!p)} style={{ position:'absolute', right:'14px', top:'50%', transform:'translateY(-50%)', color:'#a78bfa', background:'none', border:'none', cursor:'pointer' }}>
                  {showPass ? <EyeOff style={{ width:'16px', height:'16px' }} /> : <Eye style={{ width:'16px', height:'16px' }} />}
                </button>
              </div>
              {form.password && (
                <div style={{ marginTop:'10px' }}>
                  <div style={{ display:'flex', gap:'4px', marginBottom:'4px' }}>
                    {[1,2,3,4,5].map(i => (
                      <div key={i} style={{ height:'3px', flex:1, borderRadius:'4px', background: i<=s ? sColor : '#e5e1ff', transition:'all 0.3s' }} />
                    ))}
                  </div>
                  <p style={{ fontSize:'11px', color: sColor || '#a78bfa' }}>{sLabel}</p>
                </div>
              )}
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', padding:'13px' }}>
              {loading
                ? <><div style={{ width:'16px', height:'16px', border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'white', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />Creating account...</>
                : <>Create account <ArrowRight style={{ width:'16px', height:'16px' }} /></>}
            </button>
          </form>

          <div style={{ display:'flex', alignItems:'center', gap:'12px', margin:'24px 0' }}>
            <div style={{ flex:1, height:'1px', background:'#ede9fe' }} />
            <span style={{ fontSize:'12px', color:'#a78bfa' }}>or</span>
            <div style={{ flex:1, height:'1px', background:'#ede9fe' }} />
          </div>

          <p style={{ textAlign:'center', fontSize:'14px', color:'#7c6faa' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color:'#7c3aed', fontWeight:'600', textDecoration:'none' }}>Sign in</Link>
          </p>
        </div>

        <p style={{ textAlign:'center', marginTop:'20px', fontSize:'12px', color:'#b8aee0' }}>Secured with JWT + AES-256 encryption</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
