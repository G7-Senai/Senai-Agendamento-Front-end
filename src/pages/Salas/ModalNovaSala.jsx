import { useState, useEffect } from 'react';
import './Salas.css';

const DIAS_SEMANA = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];

const DEFAULT_FORM = {
  name: '',
  capacity: '',
  approval_needed: false,
  maintenance_time: 0,
  // UI only
  unidade: '',
  deviceMode: 'existente',
  deviceSelected: 'Nenhum',
  dias: ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira'],
  horarios: {
    'Segunda-feira': { open: '08:00', close: '18:00' },
    'Terça-feira':   { open: '08:00', close: '18:00' },
    'Quarta-feira':  { open: '08:00', close: '18:00' },
    'Quinta-feira':  { open: '08:00', close: '18:00' },
    'Sexta-feira':   { open: '08:00', close: '18:00' },
    'Sábado':        { open: '08:00', close: '18:00' },
    'Domingo':       { open: '08:00', close: '18:00' },
  },
};

export function ModalNovaSala({ isOpen, onClose, sala, onSave }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (sala) {
      setForm({
        ...DEFAULT_FORM,
        name: sala.name || '',
        capacity: sala.capacity || '',
        approval_needed: sala.approval_needed ?? false,
        maintenance_time: sala.maintenance_time ?? 0,
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setError('');
  }, [sala, isOpen]);

  if (!isOpen) return null;

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const toggleDia = (dia) => {
    setForm(prev => ({
      ...prev,
      dias: prev.dias.includes(dia)
        ? prev.dias.filter(d => d !== dia)
        : [...prev.dias, dia],
    }));
  };

  const setHorario = (dia, tipo, value) => {
    setForm(prev => ({
      ...prev,
      horarios: { ...prev.horarios, [dia]: { ...prev.horarios[dia], [tipo]: value } },
    }));
  };

  const handleSubmit = async () => {
    setError('');
    if (!form.name.trim()) { setError('O nome da sala é obrigatório.'); return; }
    if (!form.capacity || Number(form.capacity) <= 0) { setError('A capacidade deve ser maior que zero.'); return; }

    // Apenas os campos que a API aceita
    const payload = {
      name: form.name.trim(),
      capacity: Number(form.capacity),
      approval_needed: form.approval_needed,
      maintenance_time: Number(form.maintenance_time) || 0,
    };

    setLoading(true);
    try {
      await onSave(payload, sala?.id || null);
    } catch (err) {
      setError(err.message || 'Erro ao salvar sala.');
    } finally {
      setLoading(false);
    }
  };

  const diasAtivos = DIAS_SEMANA.filter(d => form.dias.includes(d));

  return (
    <div className="modal-overlay">
      <div className="modal-container-sala">

        <div className="modal-header-simple">
          <div>
            <h3>{sala ? 'Editar Sala' : 'Nova Sala'}</h3>
            <p className="sub-header-text">
              {sala ? 'Atualize os dados da sala' : 'Preencha os dados para cadastrar uma nova sala'}
            </p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {error && (
          <div className="modal-error-banner">
            <i className="fa-solid fa-circle-exclamation"></i> {error}
          </div>
        )}

        <div className="modal-body-full">

          {/* DADOS BÁSICOS */}
          <div className="modal-section">
            <h4 className="section-label">Dados da Sala</h4>

            <div className="form-group full">
              <label>Nome da Sala *</label>
              <input
                type="text"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="Ex: Laboratório de Automação Industrial"
                disabled={loading}
              />
            </div>

            <div className="form-group full">
              <label>Unidade SENAI *</label>
              <select value={form.unidade} onChange={e => set('unidade', e.target.value)} disabled={loading}>
                <option value="">Selecione uma unidade</option>
                <option>SENAI Campinas</option>
                <option>SENAI São Paulo</option>
                <option>SENAI Jundiaí</option>
                <option>SENAI Sorocaba</option>
              </select>
              <p className="help-text"><i className="fa-solid fa-circle-info"></i> Integração de unidades em breve</p>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label>Capacidade (pessoas) *</label>
                <input
                  type="number"
                  value={form.capacity}
                  onChange={e => set('capacity', e.target.value)}
                  placeholder="Ex: 30"
                  min="1"
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label>Tempo de Manutenção (min)</label>
                <input
                  type="number"
                  value={form.maintenance_time}
                  onChange={e => set('maintenance_time', e.target.value)}
                  placeholder="Ex: 15"
                  min="0"
                  disabled={loading}
                />
                <p className="help-text">Intervalo entre reservas para limpeza</p>
              </div>
            </div>
          </div>

          {/* DISPOSITIVO */}
          <div className="modal-section">
            <h4 className="section-label">Dispositivo de Reconhecimento Facial</h4>

            <div className="device-selection-row">
              <button
                className={`device-option-btn ${form.deviceMode === 'existente' ? 'selected' : ''}`}
                onClick={() => set('deviceMode', 'existente')}
                type="button"
              >
                <i className="fa-solid fa-wifi"></i>
                Selecionar Existente
              </button>
              <button
                className={`device-option-btn ${form.deviceMode === 'gerar' ? 'selected' : ''}`}
                onClick={() => set('deviceMode', 'gerar')}
                type="button"
              >
                <i className="fa-solid fa-plus"></i>
                Gerar Automaticamente
              </button>
            </div>

            {form.deviceMode === 'existente' && (
              <div className="form-group full">
                <select value={form.deviceSelected} onChange={e => set('deviceSelected', e.target.value)} disabled={loading}>
                  <option>Nenhum (deixar sem dispositivo)</option>
                  <option>DEV-001-FAC (Livre)</option>
                  <option>DEV-002-FAC (Livre)</option>
                </select>
                <p className="help-text">5 dispositivo(s) disponível(is) para vinculação</p>
              </div>
            )}

            <div className="warning-box">
              <i className="fa-solid fa-circle-info"></i>
              <div>
                <strong>Importante sobre dispositivos</strong>
                <p>Cada dispositivo de reconhecimento facial pode ser vinculado a apenas uma sala por vez. Dispositivos já vinculados não aparecerão na lista de seleção.</p>
              </div>
            </div>
          </div>

          {/* DIAS */}
          <div className="modal-section">
            <h4 className="section-label">Dias de Funcionamento *</h4>
            <div className="dias-grid">
              {DIAS_SEMANA.map(dia => (
                <label key={dia} className={`dia-chip ${form.dias.includes(dia) ? 'selected' : ''}`}>
                  <input type="checkbox" checked={form.dias.includes(dia)} onChange={() => toggleDia(dia)} style={{ display: 'none' }} />
                  {dia.split('-')[0]}
                </label>
              ))}
            </div>
          </div>

          {/* HORÁRIOS */}
          {diasAtivos.length > 0 && (
            <div className="modal-section">
              <h4 className="section-label">Horários de Funcionamento</h4>
              <div className="schedule-list">
                {diasAtivos.map(dia => (
                  <div className="schedule-row" key={dia}>
                    <span className="schedule-day-label">{dia}</span>
                    <div className="time-inputs">
                      <input type="time" value={form.horarios[dia]?.open || '08:00'} onChange={e => setHorario(dia, 'open', e.target.value)} disabled={loading} />
                      <span>até</span>
                      <input type="time" value={form.horarios[dia]?.close || '18:00'} onChange={e => setHorario(dia, 'close', e.target.value)} disabled={loading} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* APROVAÇÃO */}
          <div className="approval-toggle-box">
            <div>
              <strong>Requer aprovação para reserva</strong>
              <p>Quando ativado, todas as reservas precisarão de aprovação antes da confirmação</p>
            </div>
            <label className="switch">
              <input type="checkbox" checked={form.approval_needed} onChange={e => set('approval_needed', e.target.checked)} disabled={loading} />
              <span className="slider round"></span>
            </label>
          </div>

        </div>

        <div className="modal-footer-details">
          <button className="btn-text" onClick={onClose} disabled={loading}>Cancelar</button>
          <button className="btn-primary-dark" onClick={handleSubmit} disabled={loading}>
            {loading
              ? <><i className="fa-solid fa-spinner fa-spin"></i> Salvando...</>
              : sala ? 'Salvar Alterações' : 'Cadastrar Sala'
            }
          </button>
        </div>

      </div>
    </div>
  );
}