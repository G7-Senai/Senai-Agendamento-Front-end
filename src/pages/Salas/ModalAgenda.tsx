import React, { useState, useEffect, useCallback, useRef } from 'react';
import { X, Calendar as CalendarIcon, User, Bookmark, Watch, ChevronLeft, ChevronRight, CheckCircle, Clock, Users } from 'lucide-react';

interface Reserva {
  id: string;
  title?: string;
  start_at: string; 
  status: 'PENDENTE' | 'APROVADO' | 'REJEITADO';
  user_id: string;
}

interface ModalAgendaProps {
  isOpen: boolean;
  onClose: () => void;
  sala: { id: string; name: string; } | null;
}

export function ModalAgenda({ isOpen, onClose, sala }: ModalAgendaProps) {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedReserva, setSelectedReserva] = useState<Reserva | null>(null);
  const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0 });
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // --- CÁLCULO DOS TOTAIS ---
  const total = reservas.length;
  const aprovadas = reservas.filter(r => r.status === 'APROVADO').length;
  const pendentes = reservas.filter(r => r.status === 'PENDENTE').length;

  const fetchAgenda = useCallback(async () => {
    if (!sala?.id) return;
    try {
      const token = localStorage.getItem('accessToken');
      const start = new Date(year, month, 1).toISOString();
      const end = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      
      const res = await fetch(`${apiUrl}/api/spaces/${sala.id}/agenda?start_date=${start}&end_date=${end}`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      setReservas(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erro ao carregar agenda:", err);
    }
  }, [sala?.id, year, month]);

  useEffect(() => {
    if (isOpen) fetchAgenda();
  }, [isOpen, fetchAgenda]);

  useEffect(() => {
    setSelectedReserva(null);
  }, [currentDate, isOpen]);

  if (!isOpen) return null;

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calendarGrid = [];
  for (let i = 0; i < firstDayOfMonth; i++) calendarGrid.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarGrid.push(i);

  const handleReservaClick = (e: React.MouseEvent, reserva: Reserva) => {
    e.stopPropagation();
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const containerRect = scrollContainerRef.current?.getBoundingClientRect();
    if (!containerRect) return;

    const isRightSide = rect.left > window.innerWidth / 2;
    const topRelative = rect.top - containerRect.top + (scrollContainerRef.current?.scrollTop || 0);

    setPopoverPos({
      top: topRelative - 5,
      left: isRightSide ? rect.left - containerRect.left - 190 : rect.left - containerRect.left + rect.width + 8
    });
    setSelectedReserva(reserva);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(2, 6, 23, 0.85)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999, padding: '20px' }} onClick={() => setSelectedReserva(null)}>
      <div style={{ backgroundColor: '#fff', width: '100%', maxWidth: '1100px', maxHeight: '94vh', borderRadius: '24px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }} onClick={(e) => e.stopPropagation()}>
        
        <header style={{ backgroundColor: '#003C7E', color: '#fff', padding: '18px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <CalendarIcon size={22} />
            <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Agenda SENAI - {sala?.name}</h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={20} /></button>
        </header>

        <div ref={scrollContainerRef} style={{ flex: 1, overflowY: 'auto', padding: '24px', backgroundColor: '#f8fafc', position: 'relative' }}>
          
          {/* NAVEGAÇÃO E RESUMO */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginBottom: '16px' }}>
              <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer' }}>
                <ChevronLeft size={28} strokeWidth={2.5} />
              </button>
              <h3 style={{ margin: 0, fontWeight: 800, color: '#1e293b', fontSize: '1.3rem', textTransform: 'capitalize', textAlign: 'center', minWidth: '180px' }}>
                {new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(currentDate)}
              </h3>
              <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer' }}>
                <ChevronRight size={28} strokeWidth={2.5} />
              </button>
            </div>

            {/* BADGES DE RESUMO (RECUPERADOS) */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
              <div style={{ backgroundColor: '#fff', padding: '6px 14px', borderRadius: '100px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                <Users size={14} color="#64748b" />
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Total: <strong>{total}</strong></span>
              </div>
              <div style={{ backgroundColor: '#ecfdf5', padding: '6px 14px', borderRadius: '100px', border: '1px solid #10b981', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle size={14} color="#10b981" />
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#065f46' }}>Aprovadas: <strong>{aprovadas}</strong></span>
              </div>
              <div style={{ backgroundColor: '#fff7ed', padding: '6px 14px', borderRadius: '100px', border: '1px solid #f59e0b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={14} color="#f59e0b" />
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#9a3412' }}>Pendentes: <strong>{pendentes}</strong></span>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: '10px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', paddingBottom: '8px' }}>{d}</div>
            ))}

            {calendarGrid.map((dia, idx) => {
              const reservasDoDia = reservas.filter(r => {
                const d = new Date(r.start_at);
                return dia && d.getDate() === dia && d.getMonth() === month && d.getFullYear() === year;
              });

              return (
                <div key={idx} style={{ height: '130px', borderRadius: '12px', padding: '8px', display: 'flex', flexDirection: 'column', backgroundColor: dia ? '#fff' : 'transparent', border: dia ? '1px solid #e2e8f0' : 'none', overflow: 'hidden' }}>
                  {dia && <span style={{ fontWeight: 800, color: '#1e293b', fontSize: '12px', marginBottom: '4px' }}>{dia}</span>}
                  <div className="custom-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto', flex: 1, paddingRight: '2px' }}>
                    {dia && reservasDoDia.map(r => (
                      <div key={r.id} onClick={(e) => handleReservaClick(e, r)} style={{ color: '#fff', padding: '4px 6px', borderRadius: '4px', fontSize: '8px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', cursor: 'pointer', flexShrink: 0, backgroundColor: r.status === 'APROVADO' ? '#10b981' : '#f59e0b' }}>
                        {new Date(r.start_at).getHours().toString().padStart(2, '0')}:00 • {r.status}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {selectedReserva && (
            <div style={{ position: 'absolute', width: '180px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 10px 20px rgba(0,0,0,0.2)', zIndex: 1000, border: '1px solid #e2e8f0', overflow: 'hidden', top: popoverPos.top, left: popoverPos.left }}>
              <div style={{ color: '#fff', padding: '6px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: selectedReserva.status === 'APROVADO' ? '#10b981' : '#f59e0b' }}>
                <span style={{ fontSize: '10px', fontWeight: 800 }}>DETALHES</span>
                <X size={12} onClick={() => setSelectedReserva(null)} style={{ cursor: 'pointer' }} />
              </div>
              <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Bookmark size={12} color="#94a3b8" />
                  <div style={{ fontSize: '11px', color: '#1e293b', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis' }}>{selectedReserva.title || 'Reserva'}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User size={12} color="#94a3b8" />
                  <div style={{ fontSize: '10px', color: '#64748b' }}>{selectedReserva.user_id}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Watch size={12} color="#94a3b8" />
                  <div style={{ fontSize: '10px', color: '#64748b' }}>{new Date(selectedReserva.start_at).getHours().toString().padStart(2, '0')}:00h</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
}