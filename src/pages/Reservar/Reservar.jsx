import { ConstructionPage } from '../../components/ConstructionPage';

// Mudamos de "Logs" para "Reservas" para bater com o import do App.jsx
export function Reservas() { 
  return (
    <ConstructionPage 
      title="Reservar Sala"
      icon="fa-calendar-plus" // Ícone de calendário combina mais com reserva
      description="Esta seção está em desenvolvimento. Em breve você poderá realizar e gerenciar suas reservas de salas diretamente por aqui."
    />
  );
}