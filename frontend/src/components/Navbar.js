'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { Zap, LogOut, ChevronDown } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => { await logout(); router.push('/login'); };
  const initials = user?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'U';

  return (
    <nav style={{ background:'rgba(255,255,255,0.85)', backdropFilter:'blur(20px)', borderBottom:'1px solid rgba(139,92,246,0.10)', position:'sticky', top:0, zIndex:40, boxShadow:'0 1px 12px rgba(109,40,217,0.06)' }}>
      <div style={{ maxWidth:'960px', margin:'0 auto', padding:'0 20px', height:'60px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>

        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{ width:'32px', height:'32px', background:'linear-gradient(135deg,#8b5cf6,#7c3aed)', borderRadius:'10px', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 10px rgba(124,58,237,0.25)' }}>
            <Zap style={{ width:'17px', height:'17px', color:'white', fill:'white' }} />
          </div>
          <span style={{ fontFamily:'Syne,sans-serif', fontWeight:'800', fontSize:'18px', color:'#1e1b4b', letterSpacing:'-0.3px' }}>TaskFlow</span>
        </div>

        <div style={{ position:'relative' }}>
          <button onClick={()=>setOpen(p=>!p)} style={{ display:'flex', alignItems:'center', gap:'8px', padding:'6px 12px', borderRadius:'12px', background: open?'#f5f3ff':'transparent', border:'1px solid', borderColor: open?'#e5e1ff':'transparent', cursor:'pointer', transition:'all 0.15s' }}>
            <div style={{ width:'30px', height:'30px', background:'linear-gradient(135deg,#ede9fe,#ddd6fe)', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{ fontSize:'12px', fontWeight:'700', color:'#7c3aed' }}>{initials}</span>
            </div>
            <span style={{ fontSize:'13px', fontWeight:'500', color:'#4c3d8f', maxWidth:'120px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name}</span>
            <ChevronDown style={{ width:'14px', height:'14px', color:'#a78bfa', transform: open?'rotate(180deg)':'none', transition:'transform 0.2s' }} />
          </button>

          {open && (
            <>
              <div style={{ position:'fixed', inset:0, zIndex:10 }} onClick={()=>setOpen(false)} />
              <div style={{ position:'absolute', right:0, top:'calc(100% + 8px)', width:'210px', background:'white', borderRadius:'16px', border:'1px solid rgba(139,92,246,0.12)', boxShadow:'0 12px 40px rgba(109,40,217,0.12)', zIndex:20, overflow:'hidden' }} className="animate-fade-in">
                <div style={{ padding:'14px 16px', borderBottom:'1px solid #f5f3ff' }}>
                  <p style={{ fontSize:'13px', fontWeight:'600', color:'#1e1b4b', marginBottom:'2px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name}</p>
                  <p style={{ fontSize:'11px', color:'#a78bfa', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.email}</p>
                </div>
                <button onClick={handleLogout} style={{ width:'100%', display:'flex', alignItems:'center', gap:'10px', padding:'12px 16px', background:'none', border:'none', cursor:'pointer', color:'#ef4444', fontSize:'13px', fontWeight:'500', transition:'background 0.15s' }}
                  onMouseEnter={e=>e.currentTarget.style.background='#fef2f2'}
                  onMouseLeave={e=>e.currentTarget.style.background='none'}>
                  <LogOut style={{ width:'15px', height:'15px' }} />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
