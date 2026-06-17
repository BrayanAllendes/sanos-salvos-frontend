import React, { useState } from 'react';
import VecinoView from './VecinoView';
import VeterinarioView from './VeterinarioView';
import MunicipioView from './MunicipioView';

export default function Dashboard() {
  // Conexión real leyendo directamente el rol verificado por el backend
  const [rolAcreditado] = useState(localStorage.getItem('rol_sanos_y_salvos') || 'VECINO');

  return (
    <div style={{ maxWidth: '1100px', margin: '40px auto', padding: '0 20px' }}>
      
      {/* Indicador táctico del rol real detectado */}
      <div style={{ background: '#0f172a', border: '1px solid #1e293b', padding: '15px 20px', borderRadius: '8px', marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '15px' }}>
        <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
        <span style={{ color: '#94a3b8', fontSize: '13px', fontFamily: 'monospace' }}>
          SISTEMA_RESCATE // ROL_DETECTADO: <span style={{ color: '#38bdf8', fontWeight: 'bold' }}>{rolAcreditado}</span> // CONEXIÓN_ESTABLE
        </span>
      </div>

      {/* RENDERIZADO CONDICIONAL EXCLUSIVO SEGÚN TU BASE DE DATOS */}
      {rolAcreditado === 'VECINO' && <VecinoView />}
      {rolAcreditado === 'VETERINARIO' && <VeterinarioView />}
      {rolAcreditado === 'MUNICIPALIDAD' && <MunicipioView />}

    </div>
  );
}