import React, { useEffect, useState } from 'react';
import type { Unit, UnitFormData, Admin } from '../../types';
import './ModalNovaUnidade.css';

interface ModalEditarUnidadeProps {
  isOpen: boolean;
  onClose: () => void;
  unidade: Unit | null;
  onSave?: (data: UnitFormData) => void;
  onDelete?: () => void;
  isSaving?: boolean;
}

export function ModalEditarUnidade({ isOpen, onClose, unidade, onSave, onDelete, isSaving }: ModalEditarUnidadeProps): React.JSX.Element | null {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [selectedAdminIds, setSelectedAdminIds] = useState<string[]>([]);
  const [isLoadingAdmins, setIsLoadingAdmins] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;

    const token = localStorage.getItem('accessToken');

    const fetchAdmins = async (): Promise<void> => {
      setIsLoadingAdmins(true);
      try {
        const response = await fetch('/api/admins?limit=100', {
          headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        });
        if (!response.ok) throw new Error('Falha ao carregar administradores.');
        const result = await response.json();
        const allAdmins: Admin[] = Array.isArray(result) ? result : (result.data ?? []);
        setAdmins(allAdmins.filter((a) => a.status === 'ATIVO'));
      } catch {
        setAdmins([]);
      } finally {
        setIsLoadingAdmins(false);
      }
    };

    fetchAdmins();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && unidade?.admins) {
      setSelectedAdminIds(unidade.admins.map((a) => a.id));
    } else if (!isOpen) {
      setSelectedAdminIds([]);
    }
  }, [isOpen, unidade]);

  if (!isOpen) return null;

  const dados = unidade ?? { nome: '', endereco: '', cnpj: '' };

  const handleToggleAdmin = (adminId: string): void => {
    setSelectedAdminIds((prev) =>
      prev.includes(adminId) ? prev.filter((id) => id !== adminId) : [...prev, adminId]
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSave?.({
      nome: String(form.get('nome') ?? ''),
      endereco: String(form.get('endereco') ?? ''),
      cnpj: String(form.get('cnpj') ?? ''),
      admin_ids: selectedAdminIds,
    });
  };

  const handleDelete = (): void => {
    if (window.confirm(`Tem certeza que deseja EXCLUIR PERMANENTEMENTE a unidade "${dados.nome}"?\n\nEsta ação não pode ser desfeita!`)) {
      onDelete?.();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <div><h2>Editar Unidade</h2><p>Atualize as informações da unidade</p></div>
          <button className="close-btn" onClick={onClose}><i className="fa-solid fa-xmark"></i></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <h3 className="section-title">Informações Básicas</h3>
            <div className="form-group full-width">
              <label>Nome da Unidade *</label>
              <input type="text" name="nome" defaultValue={dados.nome} required />
            </div>
            <div className="form-group full-width">
              <label>Endereço *</label>
              <input type="text" name="endereco" defaultValue={dados.endereco} required />
            </div>
            <div className="form-group full-width">
              <label>CNPJ *</label>
              <input type="text" name="cnpj" defaultValue={dados.cnpj} placeholder="00.000.000/0000-00" required />
            </div>

            <div className="administrators-section">
              <h3 className="section-title">Administradores Vinculados</h3>
              <p className="section-description">Selecione os administradores que terão acesso a esta unidade</p>

              {isLoadingAdmins ? (
                <div className="no-admins">Carregando administradores...</div>
              ) : admins.length === 0 ? (
                <div className="no-admins">Nenhum administrador disponível.</div>
              ) : (
                <>
                  <div className="admins-list">
                    {admins.map((admin) => (
                      <label key={admin.id} className="admin-item">
                        <input
                          type="checkbox"
                          checked={selectedAdminIds.includes(admin.id)}
                          onChange={() => handleToggleAdmin(admin.id)}
                        />
                        <div className="admin-info">
                          <span className="admin-name">{admin.name}</span>
                          <span className="admin-email">{admin.email}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                  <div className="admins-count">
                    <i className="fa-solid fa-user-shield"></i>
                    {selectedAdminIds.length} administrador{selectedAdminIds.length !== 1 ? 'es' : ''} selecionado{selectedAdminIds.length !== 1 ? 's' : ''}
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
            <button type="button" className="btn-cancel" onClick={handleDelete} disabled={isSaving}
              style={{ background: '#B91C1C', color: 'white', borderColor: '#B91C1C' }}>
              <i className="fa-regular fa-trash-can" style={{ marginRight: '6px' }}></i>Excluir
            </button>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" className="btn-cancel" onClick={onClose} disabled={isSaving}>Cancelar</button>
              <button type="submit" className="btn-confirm" disabled={isSaving}>{isSaving ? 'Salvando...' : 'Salvar Alterações'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
