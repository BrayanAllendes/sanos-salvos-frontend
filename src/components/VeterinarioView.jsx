import React, { useState } from 'react';
import axios from 'axios';
import { uiStyles } from '../App';

const API_URL = 'http://localhost:8080/api/mascotas';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token_sanos_y_salvos');
  return { headers: { Authorization: `Bearer ${token}` } };
};

export default function VeterinarioView() {
  const [busquedaChip, setBusquedaChip] = useState('');
  const [pacienteEncontrado, setPacienteEncontrado] = useState(null);

  const realizarEscaneo = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/chip/${busquedaChip.trim()}`, getAuthHeaders());
      setPacienteEncontrado(data);
    } catch (error) {
      setPacienteEncontrado(null);
      alert('Dispositivo RFID no registrado o error en la red.');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '30px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
        <div style={{ ...uiStyles.cardContainer, margin: 0, maxWidth: '100%', borderColor: '#38bdf8' }}>
          <h3 style={{ color: '#38bdf8', fontSize: '18px', margin: 0 }}>Lector / Receptor de Microchips RFID</h3>
          <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '20px' }}>Validación de transpondedores subcutáneos homologados.</p>
          
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <input type="text" value={busquedaChip} onChange={e => setBusquedaChip(e.target.value)} placeholder="Ingresa 985121 o 102554..." style={uiStyles.input} />
            <button onClick={realizarEscaneo} style={{ ...uiStyles.button, width: '150px', background: '#38bdf8', color: '#0b0f17' }}>ESCANEAR</button>
          </div>

          {pacienteEncontrado ? (
            <div style={{ background: '#0b0f19', border: '1px solid #38bdf8', padding: '15px', borderRadius: '8px' }}>
              <h4 style={{ color: '#38bdf8', margin: '0 0 10px 0', fontSize: '14px' }}>✓ Mascota Identificada en el Nodo Central</h4>
              <p style={{ color: '#f8fafc', margin: '3px 0', fontSize: '13px' }}><strong>Paciente:</strong> {pacienteEncontrado.nombre} ({pacienteEncontrado.tipo})</p>
              <p style={{ color: '#94a3b8', margin: '3px 0', fontSize: '13px' }}><strong>Tutor ID:</strong> {pacienteEncontrado.idDueno}</p>
              <p style={{ color: '#fde047', margin: '3px 0', fontSize: '13px' }}><strong>Estado:</strong> {pacienteEncontrado.estado}</p>
              <p style={{ color: '#f8fafc', margin: '3px 0', fontSize: '13px' }}><strong>Vacunas:</strong> {pacienteEncontrado.vacunas || 'Sin registro'}</p>
            </div>
          ) : (
            <div style={{ background: '#0f141c', border: '1px dashed #1e293b', padding: '15px', borderRadius: '8px', textAlign: 'center', color: '#64748b', fontFamily: 'monospace', fontSize: '12px' }}>
              [RECEPTOR ESPERANDO TRANSMISIÓN DE HARDWARE RFID]
            </div>
          )}
        </div>

        <div style={{ ...uiStyles.cardContainer, margin: 0, maxWidth: '100%' }}>
          <h3 style={{ color: '#f8fafc', fontSize: '17px', margin: 0 }}>Ingresar Reporte Clínico Hospitalario</h3>
          <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '15px' }}>Inyecta observaciones directamente al microservicio de salud animal.</p>
          <form onSubmit={e => { e.preventDefault(); alert('Historial médico acoplado de forma exitosa.'); }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <div>
                <label style={uiStyles.label}>N° CHIP VALIDADOR</label>
                <input type="text" placeholder="Ej: 985121" required style={uiStyles.input} />
              </div>
              <div>
                <label style={uiStyles.label}>TIPO ATENCIÓN</label>
                <select style={{ ...uiStyles.input, background: '#0f141c', color: '#f8fafc' }}>
                  <option>Urgencia por Extravío</option>
                  <option>Control de Vacunas Sanitario</option>
                  <option>Esterilización Municipal</option>
                </select>
              </div>
            </div>
            <label style={uiStyles.label}>OBSERVACIONES MÉDICAS</label>
            <textarea rows="3" placeholder="Síntomas, estado nutricional, heridas visibles, etc..." required style={{ ...uiStyles.input, marginBottom: '20px', resize: 'none', fontFamily: 'inherit' }} />
            <button type="submit" style={{ ...uiStyles.button, background: '#10b981', color: '#0b0f17' }}>VINCULAR ANTECEDENTE MÉDICO</button>
          </form>
        </div>
      </div>

      <div style={{ ...uiStyles.cardContainer, margin: 0, maxWidth: '100%', borderColor: '#f43f5e' }}>
        <h3 style={{ color: '#f43f5e', fontSize: '16px', margin: 0 }}>🚨 Alertas Sanitarias Comunales</h3>
        <p style={{ color: '#64748b', fontSize: '12px', marginBottom: '20px' }}>Información epidemiológica emanada por la Dirección de Salud Municipal.</p>
        
        <div style={{ background: 'rgba(244, 63, 94, 0.05)', border: '1px solid rgba(244, 63, 94, 0.2)', padding: '12px', borderRadius: '8px', marginBottom: '15px' }}>
          <strong style={{ color: '#f43f5e', fontSize: '13px', display: 'block' }}>Brote de Distemper Detectado</strong>
          <span style={{ color: '#94a3b8', fontSize: '12px' }}>Cuadrante: Sector Rinconada / Tres Poniente. Restringir salidas vecinales.</span>
        </div>

        <div style={{ background: '#0f141c', border: '1px solid #1e293b', padding: '12px', borderRadius: '8px' }}>
          <strong style={{ color: '#38bdf8', fontSize: '13px', display: 'block' }}>Campaña Anti-Rabia 2026</strong>
          <span style={{ color: '#94a3b8', fontSize: '12px' }}>Plan de inoculación masiva para perros comunitarios sin tutor. Cupos: Activos.</span>
        </div>
      </div>
    </div>
  );
}