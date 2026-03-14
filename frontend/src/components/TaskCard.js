'use client';
import { useState } from 'react';
import { Pencil, Trash2, Clock, CheckCircle2, Circle, Loader } from 'lucide-react';

const STATUS_CONFIG = {
  'todo':        { label:'To Do',       dot:'#94a3b8', badge:'badge-todo' },
  'in-progress': { label:'In Progress', dot:'#f59e0b', badge:'badge-in-progress' },
  'done':        { label:'Done',        dot:'#22c55e', badge:'badge-done' },
};

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
}

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const [deleting, setDeleting] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const cfg = STATUS_CONFIG[task.status] || STATUS_CONFIG['todo'];

  const handleDelete = async () => {
    if (!confirm('Delete this task?')) return;
    setDeleting(true);
    await onDelete(task._id);
  };

  const cycleStatus = async () => {
    const order = ['todo','in-progress','done'];
    const next = order[(order.indexOf(task.status)+1) % order.length];
    setTransitioning(true);
    await onStatusChange(task._id, next);
    setTransitioning(false);
  };

  return (
    <div className="animate-fade-in" style={{
      background:'white', borderRadius:'14px', padding:'16px 18px',
      border:'1px solid rgba(139,92,246,0.08)',
      boxShadow:'0 1px 6px rgba(109,40,217,0.04)',
      transition:'all 0.2s', opacity: deleting?0.5:1,
      display:'flex', alignItems:'flex-start', gap:'12px',
      cursor:'default'
    }}
      onMouseEnter={e=>{ e.currentTarget.style.boxShadow='0 4px 16px rgba(109,40,217,0.10)'; e.currentTarget.style.borderColor='rgba(139,92,246,0.18)'; }}
      onMouseLeave={e=>{ e.currentTarget.style.boxShadow='0 1px 6px rgba(109,40,217,0.04)'; e.currentTarget.style.borderColor='rgba(139,92,246,0.08)'; }}
    >
      {/* Status circle */}
      <button onClick={cycleStatus} disabled={transitioning} title="Click to cycle status" style={{ marginTop:'2px', flexShrink:0, background:'none', border:'none', cursor:'pointer', padding:0 }}>
        <div style={{ width:'18px', height:'18px', borderRadius:'50%', border:`2px solid ${cfg.dot}`, background: task.status==='done'?cfg.dot:'transparent', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s' }}>
          {task.status==='done' && <div style={{ width:'7px', height:'7px', background:'white', borderRadius:'50%' }} />}
        </div>
      </button>

      {/* Content */}
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'8px' }}>
          <h3 style={{ fontSize:'14px', fontWeight:'500', color: task.status==='done'?'#a78bfa':'#1e1b4b', textDecoration: task.status==='done'?'line-through':'none', lineHeight:'1.4' }}>
            {task.title}
          </h3>
          {/* Action buttons — always visible on hover via parent */}
          <div style={{ display:'flex', gap:'4px', flexShrink:0 }}>
            <button onClick={()=>onEdit(task)} style={{ padding:'5px', background:'none', border:'none', cursor:'pointer', color:'#c4b5fd', borderRadius:'8px', transition:'all 0.15s' }}
              onMouseEnter={e=>{e.currentTarget.style.background='#f5f3ff';e.currentTarget.style.color='#7c3aed';}}
              onMouseLeave={e=>{e.currentTarget.style.background='none';e.currentTarget.style.color='#c4b5fd';}}>
              <Pencil style={{ width:'13px', height:'13px' }} />
            </button>
            <button onClick={handleDelete} disabled={deleting} style={{ padding:'5px', background:'none', border:'none', cursor:'pointer', color:'#fca5a5', borderRadius:'8px', transition:'all 0.15s' }}
              onMouseEnter={e=>{e.currentTarget.style.background='#fef2f2';e.currentTarget.style.color='#ef4444';}}
              onMouseLeave={e=>{e.currentTarget.style.background='none';e.currentTarget.style.color='#fca5a5';}}>
              <Trash2 style={{ width:'13px', height:'13px' }} />
            </button>
          </div>
        </div>

        {task.description && (
          <p style={{ fontSize:'12px', color:'#7c6faa', marginTop:'4px', lineHeight:'1.5', overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>
            {task.description}
          </p>
        )}

        <div style={{ display:'flex', alignItems:'center', gap:'10px', marginTop:'10px' }}>
          <span className={cfg.badge} style={{ display:'inline-flex', alignItems:'center', gap:'5px', fontSize:'11px', padding:'3px 9px', borderRadius:'20px', fontWeight:'500' }}>
            <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:cfg.dot, display:'inline-block' }} />
            {cfg.label}
          </span>
          <span style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'11px', color:'#c4b5fd' }}>
            <Clock style={{ width:'11px', height:'11px' }} />
            {formatDate(task.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}
