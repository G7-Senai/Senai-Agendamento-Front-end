import { useState } from "react";
import { Sidebar } from '../../components/Sidebar';
import type { Device } from '../../types';

export function Reservas() {
    const [etapaAtual, setEtapaAtual] = useState<1 | 2 | 3>(1);
    return (
        <div style={{ display: 'flex', height: '100vh' }}>
            <Sidebar />

            <main style={{ flex: 1, padding: '2rem', overflowY: 'auto'}}>
                <h1>Reserva de Salas</h1>
            </main>
        </div>
    );
}

