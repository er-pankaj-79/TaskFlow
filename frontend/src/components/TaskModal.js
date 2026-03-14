'use client';
import { useState, useEffect } from 'react';
import { X, Save, Loader2 } from 'lucide-react';

const STATUSES = [
  { value:'todo', label:'To Do', bg:'#f1f5f9', color:'#64748b', activeBg:'#e2e8f0', activeBorder:'#94a3b8' },
  { value:'in-progress', label:'In Progress', bg:'#fffbeb', color:'#d97706', activeBg:'#fef3c7', activeBorder:'#fbbf24' },
  { value:'done', label:'Done', bg:'#f0fdf4', color:'#16a34a', activeBg:'#dcfce7', activeBorder:'#4ade80' },
];

export default function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState({ title:'', description:'', status:'todo' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) setForm({ title:task.title, description:task.description||'', status:task.status });
  }, [task]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try { await onSave(form); onClose(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to save task.'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:50, display:'flex', alignItems:'center', justifyContent:'center', padding:'16px', background:'rgba(109,40,217,0.08)', backdropFilter:'blur(8px)' }}>
      <div className="animate-fade-in" style={{ background:'white', borderRadius:'20px', width:'100%', maxWidth:'480px', boxShadow:'0 24px 64px rgba(109,40,217,0.15), 0 4px 16px rgba(109,40,217,0.08)', border:'1px solid rgba(139,92,246,0.15)' }}>

        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'22px 24px 18px', borderBottom:'1px solid #f5f3ff' }}>
          <h2 style={{ fontFamily:'Syne,sans-serif', fontWeight:'700', fontSize:'17px', color:'#1e1b4b' }}>
            {task ? 'Edit task' : 'New task'}
          </h2>
          <button onClick={onClose} style={{ background:'#f5f3ff', border:'none', borderRadius:'8px', padding:'6px', cursor:'pointer', color:'#a78bfa', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <X style={{ width:'16px', height:'16px' }} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding:'22px 24px' }}>
          {error && <p style={{ fontSize:'13px', color:'#dc2626', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'10px', padding:'10px 14px', marginBottom:'16px' }}>{error}</p>}

          <div style={{ marginBottom:'16px' }}>
            <label style={{ display:'block', fontSize:'11px', fontWeight:'600', color:'#4c3d8f', marginBottom:'8px', letterSpacing:'0.05em', textTransform:'uppercase' }}>Title *</label>
            <input type="text" className="input-field" placeholder="What needs to be done?" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} required minLength={2} maxLength={100} autoFocus />
          </div>

          <div style={{ marginBottom:'16px' }}>
            <label style={{ display:'block', fontSize:'11px', fontWeight:'600', color:'#4c3d8f', marginBottom:'8px', letterSpacing:'0.05em', textTransform:'uppercase' }}>Description</label>
            <textarea className="input-field" placeholder="Add more details..." rows={3} value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} maxLength={1000} style={{ resize:'none' }} />
            <p style={{ fontSize:'11px', color:'#c4b5fd', textAlign:'right', marginTop:'4px' }}>{form.description.length}/1000</p>
          </div>

          <div style={{ marginBottom:'22px' }}>
            <label style={{ display:'block', fontSize:'11px', fontWeight:'600', color:'#4c3d8f', marginBottom:'8px', letterSpacing:'0.05em', textTransform:'uppercase' }}>Status</label>
            <div style={{ display:'flex', gap:'8px' }}>
              {STATUSES.map(s => (
                <button key={s.value} type="button" onClick={()=>setForm(p=>({...p,status:s.value}))}
                  style={{ flex:1, padding:'8px 6px', borderRadius:'10px', fontSize:'12px', fontWeight:'500', cursor:'pointer', transition:'all 0.15s', border: `1.5px solid ${form.status===s.value?s.activeBorder:'#e5e1ff'}`, background: form.status===s.value?s.activeBg:s.bg, color: form.status===s.value?s.color:'#a78bfa' }}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display:'flex', gap:'10px' }}>
            <button type="button" onClick={onClose} className="btn-ghost" style={{ flex:1 }}>Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary" style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:'6px' }}>
              {loading ? <Loader2 style={{ width:'15px', height:'15px', animation:'spin 0.7s linear infinite' }} /> : <Save style={{ width:'15px', height:'15px' }} />}
              {task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
      <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
    </div>
  );
}
