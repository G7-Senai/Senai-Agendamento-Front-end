import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Sidebar } from '../../components/Sidebar';
import { useAuth } from '../../contexts/AuthContext';
import { verificarConsentimentoLGPD, revogarConsentimentoLGPD } from '../../hooks/ServicoBiometria';
import './Perfil.css';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Booking {
  id: string;
  spaceName: string;
  unitName: string;
  date: string;
  slots: string[];
  status: 'APROVADO' | 'PENDENTE' | 'REJEITADO';
  pin?: string;
}

// ─── API ──────────────────────────────────────────────────────────────────────

async function fetchBookings(): Promise<Booking[]> {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
  };

  const [bookingsRes, spacesRes] = await Promise.all([
    fetch('/api/space-bookings/all', { headers }),
    fetch('/api/spaces/all?limit=200', { headers }),
  ]);

  if (!bookingsRes.ok) throw new Error('Erro ao buscar reservas');
  const bookingsData = await bookingsRes.json();
  const list: any[] = Array.isArray(bookingsData) ? bookingsData : bookingsData.data ?? [];

  // Build space lookup map (spaces now include unit)
  const spaceMap = new Map<string, any>();
  if (spacesRes.ok) {
    const sd = await spacesRes.json();
    const spaces: any[] = Array.isArray(sd) ? sd : sd.data ?? [];
    for (const s of spaces) spaceMap.set(s.id, s);
  }

  return list.map((b: any) => {
    const space = b.space ?? spaceMap.get(b.space_id);
    const startAt = b.start_at ? new Date(b.start_at) : null;
    const endAt = b.end_at ? new Date(b.end_at) : null;
    const pad = (n: number) => String(n).padStart(2, '0');
    const toTime = (d: Date | null) => d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '';
    const dateStr = startAt ? `${startAt.getFullYear()}-${pad(startAt.getMonth() + 1)}-${pad(startAt.getDate())}` : '';
    return {
      id: b.id,
      spaceName: space?.name ?? 'Sala desconhecida',
      unitName: space?.unit?.name ?? 'Unidade desconhecida',
      date: dateStr,
      slots: startAt && endAt ? [toTime(startAt), toTime(endAt)] : [],
      status: b.status === 'NEGADO' ? 'REJEITADO' : b.status ?? 'PENDENTE',
      pin: b.access_pin != null ? String(b.access_pin) : undefined,
    };
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatarData(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });
}

function isUpcoming(dateStr: string): boolean {
  const d = new Date(dateStr + 'T00:00:00'); d.setHours(0,0,0,0);
  const h = new Date(); h.setHours(0,0,0,0);
  return d >= h;
}

function getInitials(name: string | null | undefined): string {
  if (!name) return 'U';
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
}

function getRoleLabel(role: string): string {
  const map: Record<string, string> = {
    superadmin: 'Super Administrador', admin: 'Administrador',
    diretor: 'Diretor', aluno: 'Aluno', user: 'Usuário',
  };
  return map[role?.toLowerCase()] ?? role;
}

function StatusBadge({ status }: { status: Booking['status'] }) {
  const map = {
    APROVADO:  { label: 'Aprovado',  cls: 'aprovado'  },
    PENDENTE:  { label: 'Pendente',  cls: 'pendente'   },
    REJEITADO: { label: 'Rejeitado', cls: 'rejeitado'  },
  };
  const { label, cls } = map[status];
  return <span className={`pf-badge ${cls}`}>{label}</span>;
}

// ─── Modal QR Code ────────────────────────────────────────────────────────────

function QRModal({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const qrData = JSON.stringify({
    bookingId: booking.id,
    pin: booking.pin,
    space: `${booking.unitName} - ${booking.spaceName}`,
    date: booking.date,
    slots: [...booking.slots].sort(),
  });

  return (
    <div className="pf-qr-overlay" onClick={onClose}>
      <div className="pf-qr-modal" onClick={e => e.stopPropagation()}>
        <div className="pf-qr-header">
          <div>
            <span className="pf-qr-label">ID Digital — Acesso</span>
            <h3 className="pf-qr-title">{booking.spaceName}</h3>
            <p className="pf-qr-sub">{booking.unitName}</p>
          </div>
          <button className="pf-qr-close" onClick={onClose}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <div className="pf-qr-body">
          <div className="pf-qr-code">
            <QRCodeSVG value={qrData} size={200} level="H" includeMargin={true} />
          </div>
          {booking.pin && (
            <div className="pf-qr-pin-row">
              <span className="pf-qr-pin-label">PIN de Acesso</span>
              <div className="pf-pin-digits">
                {booking.pin.split('').map((d, i) => (
                  <span key={i} className="pf-pin-digit">{d}</span>
                ))}
              </div>
            </div>
          )}
          <div className="pf-qr-info">
            <span><i className="fa-regular fa-calendar" /> {formatarData(booking.date)}</span>
            <span>
              <i className="fa-regular fa-clock" />
              {[...booking.slots].sort()[0]} — {[...booking.slots].sort().slice(-1)[0]}
            </span>
          </div>
          <p className="pf-qr-hint">
            <i className="fa-solid fa-circle-info" />
            Apresente este QR Code ou PIN na entrada da sala
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Reserva Ativa Card ───────────────────────────────────────────────────────

function ReservaAtivaCard({ booking, onQR }: { booking: Booking; onQR: () => void }) {
  const pin = booking.pin?.split('') ?? [];
  return (
    <div className="pf-reserva-ativa">
      <div className="pf-ra-header">
        <div>
          <span className="pf-ra-label">ID Digital</span>
          <h3 className="pf-ra-title">Reserva Ativa</h3>
        </div>
        {booking.status === 'APROVADO' && (
          <button className="pf-qr-btn" onClick={onQR} title="Ver QR Code">
            <i className="fa-solid fa-qrcode" />
          </button>
        )}
      </div>
      {booking.status === 'APROVADO' && booking.pin && (
        <div className="pf-pin-section">
          <span className="pf-pin-label">PIN de Acesso</span>
          <div className="pf-pin-digits">
            {pin.map((d, i) => <span key={i} className="pf-pin-digit">{d}</span>)}
          </div>
        </div>
      )}
      {booking.status === 'PENDENTE' && (
        <div className="pf-pendente-box">
          <i className="fa-solid fa-clock" /> Aguardando aprovação do administrador
        </div>
      )}
      <div className="pf-ra-info">
        <span><i className="fa-solid fa-building" /> {booking.unitName} — {booking.spaceName}</span>
        <span><i className="fa-regular fa-calendar" /> {formatarData(booking.date)}</span>
        <span>
          <i className="fa-regular fa-clock" />
          {[...booking.slots].sort()[0]} — {[...booking.slots].sort().slice(-1)[0]}
        </span>
        <span className="pf-ra-hint">Use este PIN para acessar a sala reservada</span>
      </div>
    </div>
  );
}

// ─── Componente Principal ─────────────────────────────────────────────────────

export function Perfil() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings]   = useState<Booking[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [activeTab, setActiveTab] = useState<'ativas' | 'historico'>('ativas');
  const [qrBooking, setQrBooking] = useState<Booking | null>(null);
  const [consentimentoAtivo, setConsentimentoAtivo] = useState<boolean | null>(null);
  const [revogando, setRevogando] = useState(false);
  const [erroRevogacao, setErroRevogacao] = useState<string | null>(null);

  useEffect(() => {
    fetchBookings()
      .then(setBookings)
      .catch(() => setError('Erro ao carregar reservas. Tente novamente.'))
      .finally(() => setLoading(false));

    verificarConsentimentoLGPD()
      .then(({ accepted }) => setConsentimentoAtivo(accepted))
      .catch(() => setConsentimentoAtivo(false));
  }, []);

  const handleRevogarConsentimento = async () => {
    if (!window.confirm('Tem certeza que deseja revogar o consentimento LGPD? Seus dados biométricos serão removidos.')) return;
    setRevogando(true);
    setErroRevogacao(null);
    try {
      await revogarConsentimentoLGPD();
      setConsentimentoAtivo(false);
    } catch (err) {
      setErroRevogacao(err instanceof Error ? err.message : 'Erro ao revogar consentimento. Tente novamente.');
    } finally {
      setRevogando(false);
    }
  };

  const reservasAtivas = bookings.filter(b => isUpcoming(b.date) && b.status !== 'REJEITADO');
  const reservaAtiva   = reservasAtivas.find(b => b.status === 'APROVADO') ?? reservasAtivas[0] ?? null;
  const historico      = bookings.filter(b => !isUpcoming(b.date) || b.status === 'REJEITADO');

  return (
    <div className="pf-layout">
      <Sidebar />
      <main className="pf-main">

        <div className="pf-header">
          <h1 className="pf-header-title">Meu Perfil</h1>
          <p className="pf-header-sub">Gerencie suas informações e reservas</p>
        </div>

        <div className="pf-grid">

          {/* ── Coluna Esquerda ── */}
          <div className="pf-left">

            <div className="pf-id-card">
              <div className="pf-id-top">
                <div className="pf-id-brand">
                  <span className="pf-id-s">S</span>
                  <div className="pf-id-brand-text">
                    <span className="pf-id-senai">SENAI</span>
                    <span className="pf-id-digital">ID Digital</span>
                  </div>
                </div>
                <span className={`pf-id-status ${reservaAtiva?.status === 'APROVADO' ? 'ativo' : 'pendente'}`}>
                  <i className={`fa-solid ${reservaAtiva?.status === 'APROVADO' ? 'fa-circle-check' : 'fa-clock'}`} />
                  {reservaAtiva?.status === 'APROVADO' ? 'Ativo' : 'Pendente'}
                </span>
              </div>
              <div className="pf-avatar-large"><i className="fa-solid fa-user" /></div>
              <h2 className="pf-id-name">{user?.nome ?? 'Usuário'}</h2>
              <p className="pf-id-role">{getRoleLabel(user?.role ?? '')}</p>
              <p className="pf-id-unit">{user?.adminUnits?.[0]?.name ?? ''}</p>
            </div>

            <div className="pf-card">
              <div className="pf-user-row">
                <div className="pf-avatar-sm">{getInitials(user?.nome)}</div>
                <div className="pf-user-text">
                  <strong className="pf-user-name">{user?.nome ?? 'Usuário'}</strong>
                  <span className="pf-user-role">{getRoleLabel(user?.role ?? '')}</span>
                </div>
              </div>
              <div className="pf-divider" />
              <div className="pf-info-list">
                <div className="pf-info-row">
                  <i className="fa-regular fa-envelope" />
                  <span>{user?.email ?? '—'}</span>
                </div>
                <div className="pf-info-row">
                  <i className="fa-solid fa-building" />
                  <span>{user?.adminUnits?.[0]?.name ?? ''}</span>
                </div>
                <div className="pf-info-row">
                  <i className="fa-solid fa-shield-halved" />
                  <span>{getRoleLabel(user?.role ?? '')}</span>
                </div>
              </div>
            </div>

            <div className="pf-card pf-bio-card">
              <div className="pf-bio-top">
                <div className="pf-bio-icon"><i className="fa-solid fa-fingerprint" /></div>
                <div>
                  <strong className="pf-bio-title">Biometria Facial</strong>
                  <span className="pf-bio-status">
                    {consentimentoAtivo === null ? 'Verificando...' : consentimentoAtivo ? 'Consentimento ativo' : 'Não cadastrada'}
                  </span>
                </div>
              </div>
              <p className="pf-bio-hint">
                {consentimentoAtivo
                  ? 'Seu consentimento LGPD está ativo. Você pode revogar o consentimento e remover seus dados biométricos.'
                  : 'Cadastre sua biometria facial para acesso rápido e seguro às salas reservadas.'}
              </p>
              <button className="pf-bio-btn" onClick={() => navigate('/perfil/biometria')} disabled={consentimentoAtivo === null}>
                <i className="fa-solid fa-fingerprint" />
                {consentimentoAtivo ? 'Recadastrar Biometria' : 'Cadastrar Biometria Facial'}
                <i className="fa-solid fa-chevron-right" />
              </button>
              {consentimentoAtivo && (
                <button
                  className="pf-bio-btn"
                  style={{ marginTop: '8px', background: '#dc2626', borderColor: '#dc2626' }}
                  disabled={revogando}
                  onClick={handleRevogarConsentimento}
                >
                  <i className={`fa-solid ${revogando ? 'fa-spinner fa-spin' : 'fa-trash-can'}`} />
                  {revogando ? 'Revogando...' : 'Revogar Consentimento LGPD'}
                </button>
              )}
              {erroRevogacao && (
                <p style={{ marginTop: '8px', fontSize: '13px', color: '#dc2626' }}>{erroRevogacao}</p>
              )}
            </div>

            <button className="pf-nova-reserva-btn" onClick={() => navigate('/reservas')}>
              <i className="fa-regular fa-calendar-plus" /> Nova Reserva
            </button>

          </div>

          {/* ── Coluna Direita ── */}
          <div className="pf-right">

            {loading ? (
              <div className="pf-card pf-loading">
                <i className="fa-solid fa-spinner fa-spin" /> Carregando reservas...
              </div>
            ) : error ? (
              <div className="pf-card pf-loading" style={{ color: 'var(--text-secondary)' }}>
                <i className="fa-solid fa-circle-exclamation" style={{ color: '#dc2626' }} /> {error}
              </div>
            ) : reservaAtiva ? (
              <ReservaAtivaCard booking={reservaAtiva} onQR={() => setQrBooking(reservaAtiva)} />
            ) : (
              <div className="pf-card pf-sem-reserva">
                <i className="fa-regular fa-calendar-xmark pf-sem-icon" />
                <p>Nenhuma reserva ativa no momento.</p>
                <button className="pf-nova-reserva-btn" onClick={() => navigate('/reservas')}>
                  <i className="fa-regular fa-calendar-plus" /> Fazer uma Reserva
                </button>
              </div>
            )}

            <div className="pf-card">
              <div className="pf-tabs">
                <button className={`pf-tab ${activeTab === 'ativas' ? 'active' : ''}`} onClick={() => setActiveTab('ativas')}>
                  Próximas ({reservasAtivas.length})
                </button>
                <button className={`pf-tab ${activeTab === 'historico' ? 'active' : ''}`} onClick={() => setActiveTab('historico')}>
                  Histórico ({historico.length})
                </button>
              </div>
              <div className="pf-booking-list">
                {loading ? (
                  <div className="pf-empty">
                    <i className="fa-solid fa-spinner fa-spin" /> Carregando...
                  </div>
                ) : (activeTab === 'ativas' ? reservasAtivas : historico).length === 0 ? (
                  <div className="pf-empty">Nenhuma reserva encontrada.</div>
                ) : (
                  (activeTab === 'ativas' ? reservasAtivas : historico).map(b => (
                    <div key={b.id} className="pf-booking-item">
                      <div className="pf-booking-icon"><i className="fa-solid fa-door-open" /></div>
                      <div className="pf-booking-info">
                        <strong>{b.spaceName} — {b.unitName}</strong>
                        <span>{formatarData(b.date)}</span>
                        <span>{[...b.slots].sort()[0]} — {[...b.slots].sort().slice(-1)[0]} ({b.slots.length * 30} min)</span>
                      </div>
                      <div className="pf-booking-right">
                        <StatusBadge status={b.status} />
                        {b.status === 'APROVADO' && b.pin && (
                          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                            <span className="pf-booking-pin">PIN: {b.pin}</span>
                            <button className="pf-qr-btn-sm" onClick={() => setQrBooking(b)} title="Ver QR Code">
                              <i className="fa-solid fa-qrcode" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <p className="pf-lgpd">
              <i className="fa-solid fa-shield-halved" />
              Seus dados são protegidos de acordo com a LGPD (Lei Geral de Proteção de Dados)
            </p>

          </div>
        </div>
      </main>

      {qrBooking && (
        <QRModal booking={qrBooking} onClose={() => setQrBooking(null)} />
      )}
    </div>
  );
}