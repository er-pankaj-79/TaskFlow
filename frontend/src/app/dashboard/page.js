'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { tasksApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import TaskCard from '@/components/TaskCard';
import TaskModal from '@/components/TaskModal';
import {
  Plus, Search, Filter, ChevronLeft, ChevronRight,
  ListTodo, Loader2, CheckSquare, LayoutGrid, AlertCircle
} from 'lucide-react';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

function SkeletonCard() {
  return (
    <div style={{ background:"white", borderRadius:"14px", padding:"16px", border:"1px solid rgba(139,92,246,0.10)", boxShadow:"0 1px 6px rgba(109,40,217,0.04)" }}>
      <div className="flex gap-3">
        <div className="w-4 h-4 shimmer rounded mt-0.5 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 shimmer rounded w-3/4" />
          <div className="h-3 shimmer rounded w-1/2" />
          <div className="h-3 shimmer rounded w-1/4 mt-2" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [page, setPage] = useState(1);
  const searchTimeout = useRef(null);

  const fetchTasks = useCallback(async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const res = await tasksApi.getAll({
        page: params.page ?? page,
        limit: 8,
        status: params.status ?? statusFilter,
        search: params.search ?? search,
      });
      setTasks(res.data.data.tasks);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError('Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => { fetchTasks(); }, [page, statusFilter]);

  // Debounced search
  const handleSearchChange = (val) => {
    setSearch(val);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setPage(1);
      fetchTasks({ page: 1, search: val });
    }, 400);
  };

  const handleStatusFilter = (val) => {
    setStatusFilter(val);
    setPage(1);
  };

  const handleCreateTask = async (data) => {
    await tasksApi.create(data);
    setPage(1);
    fetchTasks({ page: 1 });
  };

  const handleUpdateTask = async (data) => {
    await tasksApi.update(editingTask._id, data);
    fetchTasks();
  };

  const handleDeleteTask = async (id) => {
    await tasksApi.delete(id);
    fetchTasks();
  };

  const handleStatusChange = async (id, status) => {
    await tasksApi.update(id, { status });
    fetchTasks();
  };

  const openEdit = (task) => { setEditingTask(task); setModalOpen(true); };
  const openCreate = () => { setEditingTask(null); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingTask(null); };

  // Stats
  const stats = [
    { label: 'Total',       value: pagination.total, icon: LayoutGrid, iconColor: '#8b5cf6' },
    { label: 'To Do',       value: tasks.filter(t => t.status === 'todo').length, icon: ListTodo, iconColor: '#94a3b8' },
    { label: 'In Progress', value: tasks.filter(t => t.status === 'in-progress').length, icon: Loader2, iconColor: '#f59e0b' },
    { label: 'Done',        value: tasks.filter(t => t.status === 'done').length, icon: CheckSquare, iconColor: '#22c55e' },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0];

  return (
    <>
      <Navbar />
      <main style={{ maxWidth:'960px', margin:'0 auto', padding:'32px 20px' }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'28px' }}>
          <div>
            <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:'26px', fontWeight:'800', color:'#1e1b4b', letterSpacing:'-0.5px', marginBottom:'4px' }}>
              {greeting}, {firstName} 👋
            </h1>
            <p style={{ color:'#7c6faa', fontSize:'14px' }}>Here's what's on your plate today.</p>
          </div>
          <button onClick={openCreate} className="btn-primary" style={{ display:'flex', alignItems:'center', gap:'7px', flexShrink:0 }}>
            <Plus style={{ width:'16px', height:'16px' }} />
            <span>New task</span>
          </button>
        </div>

        {/* Stats row */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'12px', marginBottom:'24px' }}>
          {stats.map(s => (
            <div key={s.label} style={{ background:'white', borderRadius:'14px', padding:'16px', border:'1px solid rgba(139,92,246,0.10)', boxShadow:'0 1px 6px rgba(109,40,217,0.04)' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'6px' }}>
                <s.icon style={{ width:'14px', height:'14px', color: s.iconColor }} />
                <span style={{ fontSize:'11px', color:'#a78bfa', fontWeight:'500' }}>{s.label}</span>
              </div>
              <p style={{ fontSize:'24px', fontFamily:'Syne,sans-serif', fontWeight:'800', color:'#1e1b4b' }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display:'flex', gap:'12px', marginBottom:'20px', flexWrap:'wrap' }}>
          <div style={{ position:'relative', flex:1, minWidth:'200px' }}>
            <Search style={{ position:'absolute', left:'12px', top:'50%', transform:'translateY(-50%)', width:'15px', height:'15px', color:'#a78bfa' }} />
            <input type="text" placeholder="Search tasks..." className="input-field" value={search} onChange={e=>handleSearchChange(e.target.value)} style={{ paddingLeft:'36px' }} />
          </div>

          <div style={{ display:'flex', gap:'4px', background:'white', border:'1px solid rgba(139,92,246,0.12)', borderRadius:'12px', padding:'4px' }}>
            {STATUS_TABS.map(tab => (
              <button key={tab.value} onClick={()=>handleStatusFilter(tab.value)}
                style={{ padding:'6px 14px', borderRadius:'8px', fontSize:'12px', fontWeight:'500', cursor:'pointer', border:'none', transition:'all 0.15s', whiteSpace:'nowrap',
                  background: statusFilter===tab.value ? 'linear-gradient(135deg,#8b5cf6,#7c3aed)' : 'transparent',
                  color: statusFilter===tab.value ? 'white' : '#7c6faa',
                  boxShadow: statusFilter===tab.value ? '0 2px 8px rgba(124,58,237,0.25)' : 'none'
                }}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{ display:'flex', alignItems:'center', gap:'8px', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'12px', padding:'12px 16px', marginBottom:'16px' }}>
            <AlertCircle style={{ width:'15px', height:'15px', color:'#ef4444' }} />
            <p style={{ color:'#dc2626', fontSize:'13px' }}>{error}</p>
          </div>
        )}

        {/* Task list */}
        {loading ? (
          <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : tasks.length === 0 ? (
          <div style={{ textAlign:'center', padding:'80px 20px' }}>
            <div style={{ width:'56px', height:'56px', background:'#f5f3ff', borderRadius:'16px', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
              <ListTodo style={{ width:'26px', height:'26px', color:'#c4b5fd' }} />
            </div>
            <p style={{ color:'#4c3d8f', fontWeight:'600', marginBottom:'6px', fontSize:'15px' }}>
              {search || statusFilter ? 'No tasks match your filters' : 'No tasks yet'}
            </p>
            <p style={{ color:'#a78bfa', fontSize:'13px', marginBottom:'24px' }}>
              {search || statusFilter ? 'Try adjusting your search or filter.' : 'Create your first task to get started.'}
            </p>
            {!search && !statusFilter && (
              <button onClick={openCreate} className="btn-primary" style={{ display:'inline-flex', alignItems:'center', gap:'6px' }}>
                <Plus style={{ width:'15px', height:'15px' }} /> Create task
              </button>
            )}
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
            {tasks.map(task => (
              <TaskCard key={task._id} task={task} onEdit={openEdit} onDelete={handleDeleteTask} onStatusChange={handleStatusChange} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:'24px', paddingTop:'16px', borderTop:'1px solid rgba(139,92,246,0.10)' }}>
            <p style={{ fontSize:'12px', color:'#a78bfa' }}>
              Page {pagination.page} of {pagination.totalPages} · {pagination.total} tasks
            </p>
            <div style={{ display:'flex', gap:'8px' }}>
              <button onClick={()=>setPage(p=>p-1)} disabled={!pagination.hasPrevPage||loading} className="btn-ghost" style={{ padding:'8px 12px' }}>
                <ChevronLeft style={{ width:'16px', height:'16px' }} />
              </button>
              <button onClick={()=>setPage(p=>p+1)} disabled={!pagination.hasNextPage||loading} className="btn-ghost" style={{ padding:'8px 12px' }}>
                <ChevronRight style={{ width:'16px', height:'16px' }} />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Modal */}
      {modalOpen && (
        <TaskModal
          task={editingTask}
          onClose={closeModal}
          onSave={editingTask ? handleUpdateTask : handleCreateTask}
        />
      )}
    </>
  );
}
