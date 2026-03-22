import React, { useState } from 'react';
import CartaoReserva from '../../components/CartaoReserva';
import type { Reserva } from '../../types';
import './Aprovacoes.css';

const Aprovacoes: React.FC = () => {
  const [reservas] = useState<Reserva[]>([
    {
      id: 1,
      nomeUsuario: 'Carlos Silva Santos',
      emailUsuario: 'carlos.santos@senai.br',
      avatarUrl: 'https://ui-avatars.com/api/?name=Carlos+Silva&background=0D8ABC&color=fff',
      status: 'Pendente',
      temConflito: false,
      sala: 'Sala de Reuniões A',
      unidade: 'SENAI São Paulo',
      data: '14/02/2024',
      horario: '09:00 - 11:00',
      finalidade: 'Reunião de planejamento trimestral',
    },
    {
      id: 2,
      nomeUsuario: 'Ana Paula Oliveira',
      emailUsuario: 'ana.oliveira@senai.br',
      avatarUrl: 'https://ui-avatars.com/api/?name=Ana+Paula&background=random',
      status: 'Pendente',
      temConflito: true,
      sala: 'Laboratório de Informática 2',
      unidade: 'SENAI Campinas',
      data: '15/02/2024',
      horario: '14:00 - 16:00',
      finalidade: 'Aula prática de programação',
    },
  ]);

  const handleApprove = (id: number): void => alert(`Aprovado ID: ${id}`);
  const handleReject = (id: number): void => alert(`Reprovado ID: ${id}`);

  return (
    <div className="page-aprovacoes">
      <div className="page-header">
        <div className="breadcrumbs">
          Home / Reservas / <span className="active">Pendentes</span>
        </div>
        <div className="title-area">
          <h1>Aprovações de Reservas</h1>
          <span className="count-badge">{reservas.length}</span>
        </div>
        <p className="subtitle">Gerencie solicitações de reserva de salas e recursos</p>
      </div>

      <div className="filters-bar">
        <input type="text" placeholder="Nome ou sala..." className="filter-input search" />
        <select className="filter-input"><option>Todas as Unidades</option></select>
        <input type="date" className="filter-input" />
        <select className="filter-input"><option>Pendente</option></select>
      </div>

      <div className="reservations-list">
        {reservas.map((reserva) => (
          <CartaoReserva
            key={reserva.id}
            dados={reserva}
            aoAprovar={handleApprove}
            aoReprovar={handleReject}
          />
        ))}
      </div>
    </div>
  );
};

export default Aprovacoes;