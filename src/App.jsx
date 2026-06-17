import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Registro from './components/Registro';
import Dashboard from './components/Dashboard';

export const uiStyles = {
  colors: {
    background: '#0b0f17',
    card: '#131924',
    textTitle: '#f8fafc',
    textBody: '#94a3b8',
    primary: '#38bdf8',
    success: '#10b981',
    border: '#1e293b',
    inputBg: '#0f141c',
  },
  cardContainer: {
    display: 'block',
    maxWidth: '400px',
    margin: '80px auto',
    padding: '40px 30px',
    background: '#131924',
    borderRadius: '12px',
    border: '1px solid #1e293b',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  input: {
    display: 'block',
    width: '100%',
    padding: '12px 14px',
    boxSizing: 'border-box',
    borderRadius: '8px',
    border: '1px solid #334155',
    background: '#0f141c',
    color: '#f8fafc',
    fontSize: '15px',
    outline: 'none',
    transition: 'all 0.2s ease',
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    fontWeight: '600',
    color: '#64748b',
    fontSize: '12px',
    letterSpacing: '1px',
  },
  button: {
    display: 'block',
    width: '100%', 
    padding: '14px 20px',
    boxSizing: 'border-box',
    color: '#0b0f17',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '700',
    fontSize: '15px',
    letterSpacing: '0.5px',
    textAlign: 'center',
    transition: 'all 0.2s ease',
  }
};

function App() {
  const [vista, setVista] = useState('login');
  const [token, setToken] = useState(null); 

  useEffect(() => {
    const tokenGuardado = localStorage.getItem('token_sanos_y_salvos');
    if (tokenGuardado) {
      setToken(tokenGuardado);
    }
  }, []);

  const cerrarSesion = () => {
    localStorage.removeItem('token_sanos_y_salvos');
    localStorage.removeItem('rol_sanos_y_salvos');
    localStorage.removeItem('id_usuario_sanos_y_salvos');
    setToken(null);
    setVista('login');
  };

  return (
    <div style={{ backgroundColor: uiStyles.colors.background, minHeight: '100vh', paddingBottom: '40px' }}>
      
      {/* HEADER CORREGIDO A ESPAÑOL */}
      <nav style={{ background: '#131924', borderBottom: '1px solid #1e293b', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: 'monospace', fontSize: '16px', letterSpacing: '1px' }}>
          <span style={{ color: '#f8fafc', fontWeight: '800' }}>sanos_salvos</span>
          <span style={{ color: '#475569' }}> // </span>
          <span style={{ color: uiStyles.colors.primary, fontWeight: '400' }}>plataforma</span>
        </div>
        {token && (
          <button onClick={cerrarSesion} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', fontSize: '12px', letterSpacing: '0.5px' }}>
            CERRAR SESIÓN
          </button>
        )}
      </nav>
      
      <main style={{ padding: '0 20px' }}>
        {!token ? (
          vista === 'login' ? (
            <Login alLoguear={setToken} alCambiarVista={setVista} />
          ) : (
            <Registro alCambiarVista={setVista} />
          )
        ) : (
          <Dashboard /> 
        )}
      </main>
    </div>
  );
}

export default App;