import { Sidebar } from './Sidebar';
import './ConstructionPage.css';

export function ConstructionPage({ title, description, icon }) {
  return (
    <div className="dashboard-layout">
      <Sidebar />

      {/* ADICIONEI A CLASSE 'centered-layout' AQUI NA TAG MAIN */}
      {/* Isso permite que o CSS diferencie esta página das outras */}
      <main className="content-area centered-layout">
        
            <div className="construction-card">
                <div className="icon-circle">
                    <i className={`fa-solid ${icon}`}></i>
                </div>
                <h2>{title}</h2>
                <p>{description}</p>
            </div>

      </main>
    </div>
  );
}