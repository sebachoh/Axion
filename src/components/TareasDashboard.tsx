'use client';

import { useLanguage } from '@/i18n/LanguageContext';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Task } from '@/core/domain/Task';
import { addTask, updateTaskStatus, deleteTask, reorderTasks, updateTask } from '@/app/(dashboard)/workspace/tareas/actions';
import { motion, AnimatePresence } from 'framer-motion';
import { Pencil, Calendar, CheckCircle, Circle, LayoutGrid, List, AlertCircle, Clock, Inbox, Tag } from 'lucide-react';

interface Props {
  initialTasks: Task[];
}

export default function TareasDashboard({ initialTasks }: Props) {
  const { t } = useLanguage();

  const [groupBy, setGroupBy] = useState<'date' | 'priority'>('date');
  const [viewType, setViewType] = useState<'board' | 'list'>('list');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  // Convert timestamps
  const tasks = useMemo(() => {
    return initialTasks.map(t => ({
      ...t,
      createdAt: new Date(t.createdAt)
    }));
  }, [initialTasks]);

  const getPriorityInfo = (priority: string) => {
    switch(priority) {
      case 'high': return { color: '#ff4757', icon: <AlertCircle size={14} />, label: t('workspace.high') || 'Alta' };
      case 'medium': return { color: '#ffa502', icon: <Clock size={14} />, label: t('workspace.medium') || 'Media' };
      case 'low': return { color: '#2ed573', icon: <Circle size={14} />, label: t('workspace.low') || 'Baja' };
      default: return { color: 'var(--color-text-muted)', icon: <Circle size={14} />, label: priority };
    }
  };

  // Date classification logic
  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);

  const getDaysDiff = (deadlineStr: string) => {
    const deadlineDate = new Date(deadlineStr + 'T00:00:00');
    const diffTime = deadlineDate.getTime() - todayDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const tasksPending = tasks.filter(t => t.status !== 'done');
  const tasksDone = tasks.filter(t => t.status === 'done');

  // Groups Definition
  type Group = { id: string; label: string; tasks: Task[]; color: string; icon?: React.ReactNode };
  let groups: Group[] = [];

  if (groupBy === 'date') {
    groups = [
      { id: 'today', label: t('workspace.forToday') || 'Hoy', color: '#ff4757', icon: <AlertCircle size={16} />, tasks: tasksPending.filter(t => t.deadline && getDaysDiff(t.deadline) <= 0) },
      { id: 'upcoming', label: t('workspace.next7Days') || 'Próximos Días', color: '#ffa502', icon: <Calendar size={16} />, tasks: tasksPending.filter(t => t.deadline && getDaysDiff(t.deadline) > 0) },
      { id: 'nodate', label: t('workspace.noDate') || 'Sin Fecha', color: '#7bed9f', icon: <Inbox size={16} />, tasks: tasksPending.filter(t => (!t.deadline || String(t.deadline).trim() === '')) },
    ];
  } else {
    groups = [
      { id: 'high', label: t('workspace.high') || 'Alta Prioridad', color: '#ff4757', icon: <AlertCircle size={16} />, tasks: tasksPending.filter(t => t.priority === 'high') },
      { id: 'medium', label: t('workspace.medium') || 'Media Prioridad', color: '#ffa502', icon: <Clock size={16} />, tasks: tasksPending.filter(t => t.priority === 'medium') },
      { id: 'low', label: t('workspace.low') || 'Baja Prioridad', color: '#2ed573', icon: <Circle size={16} />, tasks: tasksPending.filter(t => t.priority === 'low') },
    ];
  }

  const renderTaskContent = (task: Task) => {
    const pInfo = getPriorityInfo(task.priority);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: 0, paddingRight: '8px' }}>
        <span style={{
          fontWeight: 500, fontSize: '0.95rem', lineHeight: '1.4',
          textDecoration: task.status === 'done' ? 'line-through' : 'none',
          color: task.status === 'done' ? 'var(--color-text-muted)' : 'var(--color-text)',
          wordBreak: 'break-word', letterSpacing: '-0.01em'
        }}>
          {task.title}
        </span>
        
        {(task.notes || task.deadline || groupBy === 'date') && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', fontSize: '0.75rem', fontWeight: 500 }}>
            {task.deadline && (
              <span style={{ 
                display: 'flex', alignItems: 'center', gap: '4px',
                color: getDaysDiff(task.deadline) < 0 && task.status !== 'done' ? '#ff4757' : 'var(--color-text-muted)',
                background: 'rgba(120, 120, 120, 0.08)', padding: '2px 8px', borderRadius: '4px'
              }}>
                <Calendar size={12} />
                {task.deadline}
              </span>
            )}
            {groupBy === 'date' && task.status !== 'done' && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: pInfo.color, opacity: 0.9 }}>
                {pInfo.icon}
                {pInfo.label}
              </span>
            )}
            {task.notes && (
              <span style={{ color: 'var(--color-text-muted)', opacity: 0.8, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {task.notes}
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderTaskCard = (task: Task) => {
    if (editingTaskId === task.id) {
      return (
        <motion.form 
          key={task.id} layout
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          action={async (fd) => { await updateTask(task.id, fd); setEditingTaskId(null); }} 
          style={{
            display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem',
            borderRadius: '12px', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
            width: '100%', boxShadow: 'var(--glass-shadow)'
          }}
        >
          <input type="text" name="title" defaultValue={task.title} required autoFocus
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(120,120,120,0.2)', background: 'transparent', color: 'var(--color-text)', outline: 'none', fontSize: '0.95rem', fontWeight: 500 }} 
          />
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <select name="priority" defaultValue={task.priority} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(120,120,120,0.2)', background: 'transparent', color: 'var(--color-text)', outline: 'none', fontSize: '0.85rem' }}>
              <option value="low" style={{color: '#000'}}>⬇ {t('workspace.low') || 'Baja'}</option>
              <option value="medium" style={{color: '#000'}}>➡ {t('workspace.medium') || 'Media'}</option>
              <option value="high" style={{color: '#000'}}>⬆ {t('workspace.high') || 'Alta'}</option>
            </select>
            <input type="date" name="deadline" defaultValue={task.deadline || ''} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(120,120,120,0.2)', background: 'transparent', color: 'var(--color-text)', outline: 'none', fontSize: '0.85rem' }} />
          </div>
          <input type="text" name="notes" defaultValue={task.notes || ''} placeholder="Nota (opcional)" style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(120,120,120,0.2)', background: 'transparent', color: 'var(--color-text)', outline: 'none', fontSize: '0.85rem' }} />
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' }}>
            <button type="button" onClick={() => setEditingTaskId(null)} style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', background: 'transparent', color: 'var(--color-text-muted)', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem' }}>{t('workspace.cancel') || 'Cancelar'}</button>
            <button type="submit" style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', background: 'var(--color-text)', color: 'var(--color-bg)', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem' }}>{t('workspace.save') || 'Guardar'}</button>
          </div>
        </motion.form>
      );
    }

    const pInfo = getPriorityInfo(task.priority);
    
    return (
      <motion.div
        key={task.id} layout
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
        style={{
          display: 'flex', gap: '1rem', padding: '1rem',
          borderRadius: '12px',
          background: 'var(--glass-bg)',
          border: '1px solid rgba(120, 120, 120, 0.15)',
          alignItems: 'flex-start',
          boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
          transition: 'all 0.2s ease',
          position: 'relative'
        }}
        onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(120, 120, 120, 0.4)'}
        onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(120, 120, 120, 0.15)'}
      >
        <form action={updateTaskStatus.bind(null, task.id, task.status === 'done' ? 'pending' : 'done')} style={{ flexShrink: 0, marginTop: '2px' }}>
          <button type="submit" style={{
            width: '20px', height: '20px', borderRadius: '50%',
            border: task.status === 'done' ? `2px solid var(--color-text-muted)` : `2px solid ${pInfo.color}`,
            background: task.status === 'done' ? 'var(--color-text-muted)' : 'transparent',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s', opacity: task.status === 'done' ? 0.5 : 1
          }}>
            {task.status === 'done' && <CheckCircle size={12} color="var(--color-bg)" />}
          </button>
        </form>
        
        {renderTaskContent(task)}

        <div style={{ display: 'flex', gap: '4px', flexShrink: 0, opacity: 0.6, transition: 'opacity 0.2s' }} className="task-actions">
          <button type="button" onClick={() => setEditingTaskId(task.id)} style={{ background: 'transparent', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', padding: '4px', borderRadius: '6px' }} onMouseOver={e => (e.currentTarget.style.background = 'rgba(120,120,120,0.1)')} onMouseOut={e => (e.currentTarget.style.background = 'transparent')}>
            <Pencil size={15} />
          </button>
          <form action={deleteTask.bind(null, task.id)}>
            <button type="submit" style={{ background: 'transparent', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', padding: '4px', borderRadius: '6px' }} onMouseOver={e => (e.currentTarget.style.background = 'rgba(120,120,120,0.1)')} onMouseOut={e => (e.currentTarget.style.background = 'transparent')}>
              <span style={{ fontSize: '14px', fontWeight: 'bold' }}>✕</span>
            </button>
          </form>
        </div>
      </motion.div>
    );
  };

  const renderGroup = (group: Group) => {
    if (group.tasks.length === 0) return null;
    return (
      <div key={group.id} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: viewType === 'board' ? '320px' : '100%', flex: viewType === 'board' ? 1 : 'unset' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(120,120,120,0.15)', color: 'var(--color-text)' }}>
          <span style={{ color: group.color, display: 'flex', alignItems: 'center' }}>{group.icon}</span>
          {group.label}
          <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--color-text-muted)', background: 'rgba(120,120,120,0.1)', padding: '2px 8px', borderRadius: '12px' }}>{group.tasks.length}</span>
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <AnimatePresence>
            {group.tasks.map(task => renderTaskCard(task))}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Top Toolbar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem' }}>
          {/* Grouping Toggle */}
          <div style={{ display: 'flex', background: 'rgba(120,120,120,0.1)', padding: '4px', borderRadius: '10px' }}>
            <button onClick={() => setGroupBy('date')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', border: 'none', borderRadius: '8px', cursor: 'pointer', background: groupBy === 'date' ? 'var(--glass-bg)' : 'transparent', color: groupBy === 'date' ? 'var(--color-text)' : 'var(--color-text-muted)', fontWeight: 600, fontSize: '0.8rem', transition: 'all 0.2s', boxShadow: groupBy === 'date' ? 'var(--glass-shadow)' : 'none' }}>
              <Calendar size={14} /> Fecha
            </button>
            <button onClick={() => setGroupBy('priority')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', border: 'none', borderRadius: '8px', cursor: 'pointer', background: groupBy === 'priority' ? 'var(--glass-bg)' : 'transparent', color: groupBy === 'priority' ? 'var(--color-text)' : 'var(--color-text-muted)', fontWeight: 600, fontSize: '0.8rem', transition: 'all 0.2s', boxShadow: groupBy === 'priority' ? 'var(--glass-shadow)' : 'none' }}>
              <Tag size={14} /> Prioridad
            </button>
          </div>

          {/* View Type Toggle */}
          <div style={{ display: 'flex', background: 'rgba(120,120,120,0.1)', padding: '4px', borderRadius: '10px' }}>
            <button onClick={() => setViewType('list')} style={{ background: viewType === 'list' ? 'var(--glass-bg)' : 'transparent', border: 'none', padding: '6px', borderRadius: '8px', cursor: 'pointer', color: viewType === 'list' ? 'var(--color-text)' : 'var(--color-text-muted)', boxShadow: viewType === 'list' ? 'var(--glass-shadow)' : 'none' }}><List size={16} /></button>
            <button onClick={() => setViewType('board')} style={{ background: viewType === 'board' ? 'var(--glass-bg)' : 'transparent', border: 'none', padding: '6px', borderRadius: '8px', cursor: 'pointer', color: viewType === 'board' ? 'var(--color-text)' : 'var(--color-text-muted)', boxShadow: viewType === 'board' ? 'var(--glass-shadow)' : 'none' }}><LayoutGrid size={16} /></button>
          </div>
        </div>

        <button onClick={() => setShowQuickAdd(v => !v)} style={{
          display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '10px',
          cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', border: 'none',
          background: showQuickAdd ? 'var(--color-text-muted)' : 'var(--color-text)',
          color: 'var(--color-bg)', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          {showQuickAdd ? '✕ Cerrar' : '+ Nueva Tarea'}
        </button>
      </div>

      {/* Quick Add Form */}
      <AnimatePresence>
        {showQuickAdd && (
          <motion.form 
            initial={{ opacity: 0, height: 0, y: -10 }} animate={{ opacity: 1, height: 'auto', y: 0 }} exit={{ opacity: 0, height: 0, y: -10 }}
            action={async (fd) => { await addTask(fd); setShowQuickAdd(false); }}
            style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end',
              background: 'var(--glass-bg)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--glass-border)',
              boxShadow: 'var(--glass-shadow)', overflow: 'hidden'
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tarea</label>
              <input type="text" name="title" required placeholder="Escribe aquí..." autoFocus style={{ padding: '12px 14px', borderRadius: '8px', border: '1px solid rgba(120,120,120,0.2)', background: 'transparent', color: 'var(--color-text)', outline: 'none', fontSize: '0.95rem' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Prioridad</label>
              <select name="priority" defaultValue="medium" style={{ padding: '12px 14px', borderRadius: '8px', border: '1px solid rgba(120,120,120,0.2)', background: 'transparent', color: 'var(--color-text)', outline: 'none', fontSize: '0.95rem' }}>
                <option value="low" style={{color: '#000'}}>⬇ {t('workspace.low') || 'Baja'}</option>
                <option value="medium" style={{color: '#000'}}>➡ {t('workspace.medium') || 'Media'}</option>
                <option value="high" style={{color: '#000'}}>⬆ {t('workspace.high') || 'Alta'}</option>
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Fecha</label>
              <input type="date" name="deadline" style={{ padding: '12px 14px', borderRadius: '8px', border: '1px solid rgba(120,120,120,0.2)', background: 'transparent', color: 'var(--color-text)', outline: 'none', fontSize: '0.95rem' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Notas (opc)</label>
              <input type="text" name="notes" placeholder="Detalles..." style={{ padding: '12px 14px', borderRadius: '8px', border: '1px solid rgba(120,120,120,0.2)', background: 'transparent', color: 'var(--color-text)', outline: 'none', fontSize: '0.95rem' }} />
            </div>
            <button type="submit" style={{ padding: '12px 20px', borderRadius: '8px', border: 'none', background: 'var(--color-text)', color: 'var(--color-bg)', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem', height: '46px' }}>
              Crear Tarea
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Main Task Grid/List */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: viewType === 'board' ? 'repeat(auto-fit, minmax(300px, 1fr))' : '1fr',
        gap: '2rem', alignItems: 'start' 
      }}>
        {groups.map(renderGroup)}
      </div>

      {tasksPending.length === 0 && (
        <div style={{ width: '100%', padding: '4rem 1rem', textAlign: 'center', opacity: 0.5, fontStyle: 'italic', fontWeight: 500 }}>
          🎉 Todo al día. Disfruta tu tiempo libre.
        </div>
      )}

      {/* Completed Section */}
      {tasksDone.length > 0 && (
        <details style={{ marginTop: '2rem', background: 'transparent' }}>
          <summary style={{ padding: '1rem 0', cursor: 'pointer', fontWeight: 600, fontSize: '0.95rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '8px', listStyle: 'none', borderTop: '1px solid rgba(120,120,120,0.1)' }}>
            <CheckCircle size={16} /> Completadas
            <span style={{ background: 'rgba(120,120,120,0.1)', padding: '2px 10px', borderRadius: '12px', fontSize: '0.75rem' }}>{tasksDone.length}</span>
          </summary>
          <div style={{ padding: '1rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem', opacity: 0.8 }}>
            <AnimatePresence>
              {tasksDone.map(task => renderTaskCard(task))}
            </AnimatePresence>
          </div>
        </details>
      )}
    </div>
  );
}
