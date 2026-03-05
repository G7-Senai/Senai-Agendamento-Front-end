import { useState, useEffect } from 'react';
import './Salas.css';

export function ModalNovaSala({ isOpen, onClose, sala, onSave }) {
  if (!isOpen) return null;

  // Estados locais para controlar a UI complexa
  const [deviceMode, setDeviceMode] = useState('existente'); // 'existente' ou 'gerar'
  const [requerAprovacao, setRequerAprovacao] = useState(false);

  // Se for edição, usa os dados da sala. Se for nova, dados vazios.
  const dados = sala || {
    nome: "",
    unidade: "",
    capacidade: "",
    dispositivo: "Nenhum",
    dias: ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"], // Mock de dias marcados
    horarioInicio: "08:00",
    horarioFim: "18:00"
  };

  useEffect(() => {
    // Atualiza o toggle se estiver editando
    if (sala && sala.requerAprovacao) setRequerAprovacao(true);
  }, [sala]);

  return (
    <div className="modal-overlay">
      <div className="modal-container-sala">
        
        {/* Cabeçalho */}
        <div className="modal-header-simple">
          <div>
            <h3>{sala ? 'Editar Sala' : 'Nova Sala'}</h3>
            <p className="sub-header-text">Preencha os dados para cadastrar uma nova sala</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Corpo: Dividido em 2 Colunas (Grid) */}
        <div className="modal-body-split">
            
            {/* COLUNA DA ESQUERDA: Dados Básicos e Dispositivo */}
            <div className="split-column left-col">
                <h4 className="section-label">Dados da Sala</h4>
                
                <div className="form-group full">
                    <label>Nome da Sala *</label>
                    <input type="text" defaultValue={dados.nome} placeholder="Ex: Laboratório de Automação" />
                </div>

                <div className="form-group full">
                    <label>Unidade SENAI *</label>
                    <select defaultValue={dados.unidade}>
                        <option value="">Selecione uma unidade</option>
                        <option>SENAI Campinas</option>
                        <option>SENAI São Paulo</option>
                        <option>SENAI Jundiaí</option>
                    </select>
                </div>

                <div className="form-group full">
                    <label>Capacidade (pessoas) *</label>
                    <input type="number" defaultValue={dados.capacidade} placeholder="Ex: 30" />
                </div>

                <div className="divider-sm"></div>

                <h4 className="section-label">Dispositivo de Reconhecimento Facial</h4>
                
                {/* Botões de Seleção (Abas) */}
                <div className="device-selection-row">
                    <button 
                        className={`device-option-btn ${deviceMode === 'existente' ? 'selected' : ''}`}
                        onClick={() => setDeviceMode('existente')}
                    >
                        <i className="fa-solid fa-wifi"></i> Selecionar Existente
                    </button>
                    <button 
                        className={`device-option-btn ${deviceMode === 'gerar' ? 'selected' : ''}`}
                        onClick={() => setDeviceMode('gerar')}
                    >
                        <i className="fa-solid fa-plus"></i> Gerar Automaticamente
                    </button>
                </div>

                {deviceMode === 'existente' && (
                    <div className="form-group full">
                        <select defaultValue={dados.dispositivo}>
                            <option>Nenhum (deixar sem dispositivo)</option>
                            <option>DEV-001-FAC (Livre)</option>
                            <option>DEV-002-FAC (Livre)</option>
                        </select>
                        <p className="help-text">5 dispositivo(s) disponível(is) para vinculação</p>
                    </div>
                )}

                {/* Aviso Amarelo */}
                <div className="warning-box">
                    <i className="fa-solid fa-circle-info"></i>
                    <div>
                        <strong>Importante sobre dispositivos</strong>
                        <p>Cada dispositivo de reconhecimento facial pode ser vinculado a apenas uma sala por vez.</p>
                    </div>
                </div>
            </div>

            {/* COLUNA DA DIREITA: Horários e Dias */}
            <div className="split-column right-col">
                <h4 className="section-label">Dias e Horários de Funcionamento</h4>
                
                {/* Lista de Dias com Horários ao lado */}
                <div className="schedule-list">
                    {['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'].map((dia) => (
                        <div className="schedule-row" key={dia}>
                            <div className="day-check">
                                <input type="checkbox" id={`chk-${dia}`} defaultChecked={dados.dias?.includes(dia.split('-')[0])} />
                                <label htmlFor={`chk-${dia}`}>{dia}</label>
                            </div>
                            <div className="time-inputs">
                                <input type="time" defaultValue={dados.horarioInicio} />
                                <span>até</span>
                                <input type="time" defaultValue={dados.horarioFim} />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="divider-sm"></div>

                {/* Toggle de Aprovação */}
                <div className="approval-toggle-box">
                    <div>
                        <strong>Requer aprovação para reserva</strong>
                        <p>Quando ativado, todas as reservas precisarão de aprovação antes da confirmação</p>
                    </div>
                    <label className="switch">
                        <input 
                            type="checkbox" 
                            checked={requerAprovacao} 
                            onChange={(e) => setRequerAprovacao(e.target.checked)} 
                        />
                        <span className="slider round"></span>
                    </label>
                </div>

            </div>
        </div>

        {/* Rodapé */}
        <div className="modal-footer-details">
            <button className="btn-text" onClick={onClose}>Cancelar</button>
            <button className="btn-primary-dark">
                {sala ? 'Salvar Alterações' : 'Cadastrar Sala'}
            </button>
        </div>

      </div>
    </div>
  );
}