import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  FaTimes, FaCalendarAlt, FaUser, FaBookmark, 
  FaClock, FaChevronLeft, FaChevronRight, FaCheckCircle, FaUsers 
} from 'react-icons/fa'; 
import styles from './ModalAgenda.module.css'; 

interface Reserva {
  id: string;
  title?: string;
  start_at: string;
  end_at: string;
  status: 'PENDENTE' | 'APROVADO' | 'REJEITADO';
  user_name: string;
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

  const fetchAgenda = useCallback(async () => {
    if (!sala?.id) return;
    try {
      const token = localStorage.getItem('accessToken');
      const start = new Date(year, month, 1).toISOString();
      const end = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
      
      const res = await fetch(`/api/spaces/${sala.id}/agenda?start_date=${start}&end_date=${end}`, {
        headers: { 
          'Authorization': `Bearer ${token}`, 
          'Content-Type': 'application/json' 
        }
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

  if (!isOpen) return null;

  // Formatação de horário corrigida (Item 15)
  const formatHour = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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
      left: isRightSide ? rect.left - containerRect.left - 210 : rect.left - containerRect.left + rect.width + 8
    });
    setSelectedReserva(reserva);
  };

  return (
    <div className={styles.overlay} onClick={() => setSelectedReserva(null)}>
      <div className={styles.modalContainer} onClick={(e) => e.stopPropagation()}>
        
        <header className={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <FaCalendarAlt size={20} />
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Agenda SENAI - {sala?.name}</h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
            <FaTimes size={20} />
          </button>
        </header>

        <div ref={scrollContainerRef} className={styles.scrollContent}>
          
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
            <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} style={{ cursor: 'pointer', background: 'none', border: 'none' }}>
              <FaChevronLeft size={20} color="#475569" />
            </button>
            <h3 style={{ textTransform: 'capitalize', minWidth: '180px', textAlign: 'center' }}>
              {new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(currentDate)}
            </h3>
            <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} style={{ cursor: 'pointer', background: 'none', border: 'none' }}>
              <FaChevronRight size={20} color="#475569" />
            </button>
          </div>

          <div className={styles.calendarGrid}>
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: '11px', fontWeight: 700, color: '#94a3b8' }}>{d}</div>
            ))}

            {calendarGrid.map((dia, idx) => {
              const reservasDoDia = reservas.filter(r => {
                const d = new Date(r.start_at);
                return dia && d.getDate() === dia && d.getMonth() === month;
              });

              return (
                <div key={idx} className={dia ? styles.dayCard : ''} style={{ border: !dia ? 'none' : '' }}>
                  {dia && <span style={{ fontWeight: 800, fontSize: '12px' }}>{dia}</span>}
                  <div style={{ overflowY: 'auto', flex: 1, marginTop: '4px' }}>
                    {dia && reservasDoDia.map(r => (
                      <div 
                        key={r.id} 
                        onClick={(e) => handleReservaClick(e, r)} 
                        className={styles.reservaItem}
                        style={{ backgroundColor: r.status === 'APROVADO' ? '#10b981' : '#f59e0b', marginBottom: '2px' }}
                      >
                        {formatHour(r.start_at)} • {r.status}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {selectedReserva && (
            <div className={styles.popover} style={{ top: popoverPos.top, left: popoverPos.left }}>
              <div style={{ padding: '6px 10px', color: '#fff', display: 'flex', justifyContent: 'space-between', backgroundColor: selectedReserva.status === 'APROVADO' ? '#10b981' : '#f59e0b' }}>
                <span style={{ fontSize: '10px', fontWeight: 800 }}>DETALHES</span>
                <FaTimes size={10} onClick={() => setSelectedReserva(null)} style={{ cursor: 'pointer' }} />
              </div>
              <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                  <FaBookmark color="#94a3b8" size={10} />
                  <strong>{selectedReserva.title || 'Reserva'}</strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                  <FaUser color="#94a3b8" size={10} />
                  <span>{selectedReserva.user_name}</span> {/* Exibe Nome (Item 16) */}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                  <FaClock color="#94a3b8" size={10} />
                  <span>{formatHour(selectedReserva.start_at)} – {formatHour(selectedReserva.end_at)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}