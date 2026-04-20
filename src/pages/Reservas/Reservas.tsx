import { useState, useEffect, useRef } from 'react';
import { Sidebar } from '../../components/Sidebar';
import './Reservas.css';

// ─── Config ───────────────────────────────────────────────────────────────────

function getToken(): string {
  return localStorage.getItem('accessToken') ?? '';
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw { status: res.status, ...error };
  }
  return res.json();
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface Unidade { id: string; name: string; address: string; }
interface Sala    { id: string; name: string; capacity: number; unit_id: string; unit?: { name: string; address?: string }; }
interface SlotRaw { start_at: string; end_at: string; available: boolean; }
interface Slot    { time: string; available: boolean; start_at: string; end_at: string; }
interface Booking {
  id: string; spaceName: string; unitName: string;
  date: string; slots: string[];
  status: 'APROVADO' | 'PENDENTE' | 'REJEITADO';
  pin?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
               'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

function diasDoMes(ano: number, mes: number) { return new Date(ano, mes + 1, 0).getDate(); }
function primeiroDiaSemana(ano: number, mes: number) { return new Date(ano, mes, 1).getDay(); }
function toISODate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function formatarData(d: Date) {
  return d.toLocaleDateString('pt-BR', { weekday:'long', day:'2-digit', month:'long', year:'numeric' });
}
function isWeekend(ano: number, mes: number, dia: number) {
  const dow = new Date(ano, mes, dia).getDay();
  return dow === 0 || dow === 6;
}

// ─── Stepper ──────────────────────────────────────────────────────────────────

function Stepper({ etapa }: { etapa: number }) {
  const steps = [
    { num: 1, label: 'Local'       },
    { num: 2, label: 'Data'        },
    { num: 3, label: 'Horário'     },
    { num: 4, label: 'Confirmação' },
  ];
  return (
    <div className="rv-stepper">
      {steps.map((s, i) => (
        <div key={s.num} className="rv-stepper-item">
          <div className={`rv-step-circle ${etapa > s.num ? 'done' : etapa === s.num ? 'active' : ''}`}>
            {etapa > s.num ? <i className="fa-solid fa-check" /> : s.num}
          </div>
          <span className={`rv-step-label ${etapa === s.num ? 'active' : ''}`}>{s.label}</span>
          {i < steps.length - 1 && (
            <div className={`rv-step-line ${etapa > s.num ? 'done' : ''}`} />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Etapa 1: Local ───────────────────────────────────────────────────────────

function EtapaLocal({
  unidadeId, salaId, capacidadeMin,
  onUnidade, onSala, onCapacidade, onNomes,
}: {
  unidadeId: string | null; salaId: string | null; capacidadeMin: number;
  onUnidade: (id: string) => void; onSala: (id: string) => void;
  onCapacidade: (v: number) => void;
  onNomes: (u: string, s: string) => void;
}) {
  const [allSalas, setAllSalas]   = useState<Sala[]>([]);
  const [unidades, setUnidades]   = useState<Unidade[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  // Busca salas e unidades em paralelo. Se /units der 403, extrai unidades das salas.
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Busca salas (acessível a todos)
        const spacesRes = await apiFetch<Sala[] | { data: Sala[] }>('/spaces/all?limit=200');
        const salas = Array.isArray(spacesRes) ? spacesRes : spacesRes.data ?? [];
        setAllSalas(salas);

        // Extrai unidades únicas das salas (agora spaces retorna unit.name)
        const unitMap = new Map<string, Unidade>();
        for (const s of salas) {
          if (!unitMap.has(s.unit_id)) {
            unitMap.set(s.unit_id, {
              id: s.unit_id,
              name: s.unit?.name ?? 'Unidade',
              address: s.unit?.address ?? '',
            });
          }
        }
        setUnidades(Array.from(unitMap.values()));
      } catch {
        setError('Erro ao carregar salas.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filtrar salas pela unidade selecionada
  const salasFiltered = allSalas.filter(s => {
    if (!unidadeId) return false;
    if (s.unit_id !== unidadeId) return false;
    if (capacidadeMin && s.capacity < capacidadeMin) return false;
    return true;
  });

  function handleUnidade(u: Unidade) {
    onUnidade(u.id); onSala(''); onNomes(u.name, '');
  }
  function handleSala(s: Sala) {
    onSala(s.id);
    const uNome = unidades.find(u => u.id === unidadeId)?.name ?? '';
    onNomes(uNome, s.name);
  }

  if (loading) {
    return <div className="rv-loading"><i className="fa-solid fa-spinner fa-spin" /> Carregando...</div>;
  }
  if (error) {
    return <div className="rv-error"><i className="fa-solid fa-circle-exclamation" /> {error}</div>;
  }

  return (
    <div className="rv-etapa-local">
      {/* Unidades */}
      <div className="rv-col">
        <h2 className="rv-col-title"><i className="fa-solid fa-building" /> Selecione a Unidade</h2>
        <div className="rv-card-list">
          {unidades.map(u => (
            <button key={u.id} className={`rv-card ${unidadeId === u.id ? 'selected' : ''}`} onClick={() => handleUnidade(u)}>
              <div className="rv-card-icon"><i className="fa-solid fa-building-columns" /></div>
              <div className="rv-card-info">
                <span className="rv-card-label">{u.name}</span>
                <span className="rv-card-sub">{u.address}</span>
              </div>
              <div className={`rv-radio ${unidadeId === u.id ? 'checked' : ''}`} />
            </button>
          ))}
        </div>
      </div>

      {/* Salas */}
      <div className="rv-col">
        <div className="rv-col-title-row">
          <h2 className="rv-col-title"><i className="fa-solid fa-door-open" /> Selecione a Sala</h2>
          {unidadeId && (
            <div className="rv-filtro-capacidade">
              <label htmlFor="cap-filter"><i className="fa-solid fa-users" /> Mín. pessoas</label>
              <input
                id="cap-filter" type="number" min={1} max={200}
                value={capacidadeMin || ''} placeholder="Qualquer"
                onChange={e => onCapacidade(Number(e.target.value))}
                className="rv-input-cap"
              />
            </div>
          )}
        </div>
        {!unidadeId ? (
          <div className="rv-empty">Selecione uma unidade primeiro</div>
        ) : salasFiltered.length === 0 ? (
          <div className="rv-empty">Nenhuma sala encontrada para esses filtros.</div>
        ) : (
          <div className="rv-card-list">
            {salasFiltered.map(s => (
              <button key={s.id} className={`rv-card ${salaId === s.id ? 'selected' : ''}`} onClick={() => handleSala(s)}>
                <div className="rv-card-icon"><i className="fa-solid fa-door-open" /></div>
                <div className="rv-card-info">
                  <span className="rv-card-label">{s.name}</span>
                  <span className="rv-card-sub">Capacidade: {s.capacity} pessoas</span>
                </div>
                <div className={`rv-radio ${salaId === s.id ? 'checked' : ''}`} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Etapa 2: Data ────────────────────────────────────────────────────────────

function EtapaData({ dataSelecionada, onData }: { dataSelecionada: Date | null; onData: (d: Date) => void }) {
  const hoje = new Date();
  const [mes, setMes] = useState(hoje.getMonth());
  const [ano, setAno] = useState(hoje.getFullYear());

  function navMes(dir: -1 | 1) {
    let nm = mes + dir, na = ano;
    if (nm < 0) { nm = 11; na--; }
    if (nm > 11) { nm = 0; na++; }
    setMes(nm); setAno(na);
  }

  function isDisabled(d: number) {
    const dt = new Date(ano, mes, d); dt.setHours(0, 0, 0, 0);
    const h  = new Date(); h.setHours(0, 0, 0, 0);
    return dt < h || isWeekend(ano, mes, d);
  }

  function isSel(d: number) {
    return !!dataSelecionada &&
      dataSelecionada.getFullYear() === ano &&
      dataSelecionada.getMonth()    === mes &&
      dataSelecionada.getDate()     === d;
  }

  return (
    <div className="rv-etapa-data">
      <h2 className="rv-col-title"><i className="fa-regular fa-calendar" /> Selecione a Data</h2>
      <p className="rv-horarios-sub">Sábados e domingos não estão disponíveis para reserva.</p>
      <div className="rv-calendar">
        <div className="rv-cal-header">
          <button className="rv-cal-nav" onClick={() => navMes(-1)}><i className="fa-solid fa-chevron-left" /></button>
          <span className="rv-cal-month">{MESES[mes]} {ano}</span>
          <button className="rv-cal-nav" onClick={() => navMes(1)}><i className="fa-solid fa-chevron-right" /></button>
        </div>
        <div className="rv-cal-grid">
          {DIAS_SEMANA.map(d => <div key={d} className="rv-cal-dow">{d}</div>)}
          {Array.from({ length: primeiroDiaSemana(ano, mes) }).map((_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: diasDoMes(ano, mes) }, (_, i) => i + 1).map(d => (
            <button
              key={d} disabled={isDisabled(d)}
              className={`rv-cal-day ${isSel(d) ? 'selected' : ''} ${isDisabled(d) ? 'past' : ''} ${isWeekend(ano, mes, d) ? 'weekend' : ''}`}
              onClick={() => !isDisabled(d) && onData(new Date(ano, mes, d))}
            >{d}</button>
          ))}
        </div>
      </div>
      {dataSelecionada && (
        <div className="rv-data-selecionada">
          <i className="fa-regular fa-calendar-check" />
          Data selecionada: <strong>{formatarData(dataSelecionada)}</strong>
        </div>
      )}
    </div>
  );
}

// ─── Etapa 3: Horários ────────────────────────────────────────────────────────

function EtapaHorarios({
  spaceId, date, horarios, onToggle, unidadeNome, salaNome, onSlotsLoaded,
}: {
  spaceId: string; date: Date | null;
  horarios: string[]; onToggle: (h: string) => void;
  unidadeNome: string; salaNome: string;
  onSlotsLoaded?: (slots: Slot[]) => void;
}) {
  const [slots, setSlots]     = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  useEffect(() => {
    if (!spaceId || !date) return;
    setLoading(true); setError('');
    apiFetch<SlotRaw[]>(`/spaces/${spaceId}/slots?date=${toISODate(date)}T12:00:00`)
      .then((raw) => {
        const mapped = raw.map((s) => {
          const startTime = new Date(s.start_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
          return { time: startTime, available: s.available, start_at: s.start_at, end_at: s.end_at };
        });
        setSlots(mapped);
        onSlotsLoaded?.(mapped);
      })
      .catch(() => setError('Erro ao carregar horários disponíveis.'))
      .finally(() => setLoading(false));
  }, [spaceId, date]);

  return (
    <div className="rv-etapa-horarios">
      <h2 className="rv-col-title"><i className="fa-regular fa-clock" /> Selecione os Horários</h2>
      <p className="rv-horarios-sub">Cada slot tem duração de 30 minutos. Selecione um ou mais horários.</p>
      <div className="rv-resumo-info">
        <span><strong>Unidade:</strong> {unidadeNome}</span>
        <span><strong>Sala:</strong> {salaNome}</span>
        {date && <span><strong>Data:</strong> {date.toLocaleDateString('pt-BR')}</span>}
      </div>
      <div className="rv-legenda">
        <span className="rv-leg-item"><span className="rv-leg-box livre" /> Livre</span>
        <span className="rv-leg-item"><span className="rv-leg-box selecionado" /> Selecionado</span>
        <span className="rv-leg-item"><span className="rv-leg-box reservado" /> Reservado</span>
      </div>
      {loading ? (
        <div className="rv-loading"><i className="fa-solid fa-spinner fa-spin" /> Carregando horários...</div>
      ) : error ? (
        <div className="rv-error"><i className="fa-solid fa-circle-exclamation" /> {error}</div>
      ) : (
        <div className="rv-slots-grid">
          {slots.map(slot => {
            const sel = horarios.includes(slot.time);
            return (
              <button
                key={slot.time} disabled={!slot.available}
                className={`rv-slot ${!slot.available ? 'reservado' : sel ? 'selecionado' : 'livre'}`}
                onClick={() => slot.available && onToggle(slot.time)}
              >
                {slot.time}
                {sel && <i className="fa-solid fa-check rv-slot-check" />}
              </button>
            );
          })}
        </div>
      )}
      {horarios.length > 0 && (
        <div className="rv-horarios-summary">
          <p><strong>{horarios.length} horário{horarios.length > 1 ? 's' : ''} selecionado{horarios.length > 1 ? 's' : ''}</strong></p>
          <div className="rv-horarios-tags">
            {[...horarios].sort().map(h => <span key={h} className="rv-tag">{h}</span>)}
          </div>
          <p className="rv-duracao">Duração total: {horarios.length * 30} minutos</p>
        </div>
      )}
    </div>
  );
}

// ─── Etapa 4: Confirmação ─────────────────────────────────────────────────────

function TelaConfirmacao({ booking, onNova }: { booking: Booking; onNova: () => void }) {
  const aprovado = booking.status === 'APROVADO';
  return (
    <div className="rv-confirmacao">
      <div className={`rv-confirm-icon ${aprovado ? 'aprovado' : 'pendente'}`}>
        <i className={`fa-solid ${aprovado ? 'fa-circle-check' : 'fa-clock'}`} />
      </div>
      <h2 className="rv-confirm-title">{aprovado ? 'Reserva Confirmada!' : 'Reserva em Análise'}</h2>
      <p className="rv-confirm-sub">
        {aprovado
          ? 'Sua reserva foi aprovada. Use o PIN abaixo para acessar a sala.'
          : 'Sua solicitação foi enviada e está aguardando aprovação. Você será notificado em breve.'}
      </p>

      {aprovado && booking.pin && (
        <div className="rv-pin-box">
          <span className="rv-pin-label"><i className="fa-solid fa-key" /> PIN de Acesso</span>
          <span className="rv-pin-value">{booking.pin}</span>
          <span className="rv-pin-hint">Apresente este PIN na entrada da sala</span>
        </div>
      )}

      <div className="rv-confirm-details">
        {([
          ['Sala',     booking.spaceName],
          ['Unidade',  booking.unitName],
          ['Data',     new Date(booking.date + 'T00:00:00').toLocaleDateString('pt-BR', { weekday:'long', day:'2-digit', month:'long', year:'numeric' })],
          ['Horários', [...booking.slots].sort().join(', ')],
          ['Duração',  `${booking.slots.length * 30} minutos`],
        ] as [string, string][]).map(([k, v]) => (
          <div key={k} className="rv-confirm-row">
            <span className="rv-confirm-key">{k}</span>
            <span className="rv-confirm-val">{v}</span>
          </div>
        ))}
        <div className="rv-confirm-row">
          <span className="rv-confirm-key">Status</span>
          <span className={`rv-status-badge ${aprovado ? 'aprovado' : 'pendente'}`}>{booking.status}</span>
        </div>
      </div>

      <button className="rv-btn-nova" onClick={onNova}>
        <i className="fa-solid fa-plus" /> Nova Reserva
      </button>
    </div>
  );
}

// ─── Componente Principal ─────────────────────────────────────────────────────

export function Reservas() {
  const slotsRef = useRef<Slot[]>([]);
  const [etapa, setEtapa]              = useState<1 | 2 | 3 | 4>(1);
  const [unidadeId, setUnidadeId]      = useState<string | null>(null);
  const [salaId, setSalaId]            = useState<string | null>(null);
  const [capacidadeMin, setCapacidade] = useState<number>(0);
  const [data, setData]                = useState<Date | null>(null);
  const [horarios, setHorarios]        = useState<string[]>([]);
  const [submitting, setSubmitting]    = useState(false);
  const [erro409, setErro409]          = useState(false);
  const [erroMsg, setErroMsg]          = useState('');
  const [booking, setBooking]          = useState<Booking | null>(null);
  const [unidadeNome, setUnidadeNome]  = useState('');
  const [salaNome, setSalaNome]        = useState('');

  function toggleHorario(h: string) {
    setHorarios(prev => {
      // Se já está selecionado, só permite remover se for o primeiro ou último
      if (prev.includes(h)) {
        const sorted = [...prev].sort();
        if (h === sorted[0] || h === sorted[sorted.length - 1]) {
          return prev.filter(x => x !== h);
        }
        // Não permite remover slot do meio (quebraria contiguidade)
        return prev;
      }

      // Se é o primeiro slot, adiciona direto
      if (prev.length === 0) return [h];

      // Verifica se o novo slot é adjacente a algum já selecionado
      const allSlots = slotsRef.current.map(s => s.time);
      const sorted = [...prev].sort();
      const first = sorted[0];
      const last = sorted[sorted.length - 1];
      const firstIdx = allSlots.indexOf(first);
      const lastIdx = allSlots.indexOf(last);
      const newIdx = allSlots.indexOf(h);

      // Só permite adicionar se for imediatamente antes do primeiro ou depois do último
      if (newIdx === firstIdx - 1 || newIdx === lastIdx + 1) {
        return [...prev, h];
      }

      // Slot não adjacente — não adiciona
      return prev;
    });
  }

  function podeAvancar() {
    if (etapa === 1) return !!unidadeId && !!salaId;
    if (etapa === 2) return !!data;
    if (etapa === 3) return horarios.length > 0;
    return false;
  }

  async function confirmar() {
    if (!salaId || !data || horarios.length === 0) return;
    setSubmitting(true); setErro409(false); setErroMsg('');
    try {
      // Encontrar start_at/end_at dos slots selecionados (primeiro e último)
      const selectedSlots = horarios
        .map(h => slotsRef.current.find(s => s.time === h))
        .filter(Boolean)
        .sort((a, b) => a!.start_at.localeCompare(b!.start_at));

      const firstSlot = selectedSlots[0]!;
      const lastSlot = selectedSlots[selectedSlots.length - 1]!;

      const result = await apiFetch<Booking>('/space-bookings/create', {
        method: 'POST',
        body: JSON.stringify({
          space_id: salaId,
          start_at: firstSlot.start_at,
          end_at:   lastSlot.end_at,
        }),
      });
      setBooking({
        ...result,
        spaceName: salaNome,
        unitName:  unidadeNome,
        date: toISODate(data),
        slots: horarios.sort(),
      });
      setEtapa(4);
    } catch (err: any) {
      if (err?.status === 409) {
        setErro409(true);
      } else {
        setErroMsg('Erro ao criar reserva. Tente novamente.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  function novaReserva() {
    setEtapa(1); setUnidadeId(null); setSalaId(null);
    setData(null); setHorarios([]); setBooking(null);
    setErro409(false); setErroMsg('');
    setUnidadeNome(''); setSalaNome('');
  }

  return (
    <div className="rv-layout">
      <Sidebar />
      <main className="rv-main">
        <div className="rv-header">
          <h1 className="rv-title">Reserva de Salas</h1>
          <p className="rv-subtitle">SENAI — Sistema de Agendamento</p>
        </div>

        <div className="rv-card-container">
          <Stepper etapa={etapa} />

          {/* Erro 409 — conflito */}
          {erro409 && (
            <div className="rv-alert-conflict">
              <i className="fa-solid fa-triangle-exclamation" />
              <div>
                <strong>Conflito de horário (409)</strong>
                <p>Um ou mais horários selecionados já foram reservados. Volte e escolha outros horários.</p>
              </div>
              <button onClick={() => setErro409(false)} className="rv-alert-close">
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
          )}

          {/* Erro genérico */}
          {erroMsg && (
            <div className="rv-error" style={{ marginBottom: '0.5rem' }}>
              <i className="fa-solid fa-circle-exclamation" /> {erroMsg}
            </div>
          )}

          <div className="rv-content">
            {etapa === 1 && (
              <EtapaLocal
                unidadeId={unidadeId} salaId={salaId} capacidadeMin={capacidadeMin}
                onUnidade={setUnidadeId} onSala={setSalaId} onCapacidade={setCapacidade}
                onNomes={(u, s) => { setUnidadeNome(u); setSalaNome(s); }}
              />
            )}
            {etapa === 2 && <EtapaData dataSelecionada={data} onData={setData} />}
            {etapa === 3 && (
              <EtapaHorarios
                spaceId={salaId ?? ''} date={data}
                horarios={horarios} onToggle={toggleHorario}
                unidadeNome={unidadeNome} salaNome={salaNome}
                onSlotsLoaded={(s) => { slotsRef.current = s; }}
              />
            )}
            {etapa === 4 && booking && (
              <TelaConfirmacao booking={booking} onNova={novaReserva} />
            )}
          </div>

          {/* Navegação — oculta na etapa 4 */}
          {etapa < 4 && (
            <div className="rv-nav-btns">
              {etapa > 1 && (
                <button className="rv-btn-voltar" onClick={() => setEtapa(e => (e - 1) as 1 | 2 | 3)}>
                  <i className="fa-solid fa-chevron-left" /> Voltar
                </button>
              )}
              <div style={{ flex: 1 }} />
              {etapa < 3 ? (
                <button className="rv-btn-proximo" disabled={!podeAvancar()} onClick={() => setEtapa(e => (e + 1) as 1 | 2 | 3)}>
                  Próxima Etapa <i className="fa-solid fa-chevron-right" />
                </button>
              ) : (
                <button className="rv-btn-confirmar" disabled={!podeAvancar() || submitting} onClick={confirmar}>
                  {submitting
                    ? <><i className="fa-solid fa-spinner fa-spin" /> Enviando...</>
                    : <><i className="fa-solid fa-circle-check" /> Confirmar Reserva</>}
                </button>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}