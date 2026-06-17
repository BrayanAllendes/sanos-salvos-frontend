import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { uiStyles } from '../App';

const API_URL = 'http://localhost:8080/api/mascotas';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token_sanos_y_salvos');
  return { headers: { Authorization: `Bearer ${token}` } };
};

export default function MunicipioView() {
  const [alertas, setAlertas] = useState([]);

  const fetchAlertas = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/estado/Buscado 🚨`, getAuthHeaders());
      setAlertas(data.map(m => ({
        id: m.id,
        mascota: m.nombre,
        sector: m.sector || 'Sector no especificado',
        prioridad: m.prioridad || 'ALTA',
        despachado: m.despachado || false,
        raw: m
      })));
    } catch (error) {
      console.error('Error fetching alertas', error);
    }
  };

  useEffect(() => {
    fetchAlertas();
  }, []);

  const despacharMovil = async (id) => {
    try {
      // FIX: Se usa el endpoint dedicado PUT /api/mascotas/{id}/despachar.
      //
      // Antes se llamaba al PUT genérico con el body completo de la mascota,
      // lo que significaba que CUALQUIER rol podía despachar si conocía la URL.
      //
      // Ahora el API Gateway valida que el JWT tenga rol=MUNICIPALIDAD antes
      // de que el request llegue al microservicio. Si el rol es otro, el Gateway
      // retorna 403 Forbidden directamente y este catch lo maneja con un mensaje claro.
      await axios.put(`${API_URL}/${id}/despachar`, {}, getAuthHeaders());
      alert(`✅ Patrulla asignada al ticket ${id}. Móvil en camino.`);
      fetchAlertas();
    } catch (error) {
      if (error.response?.status === 403) {
        alert('❌ Acceso denegado: solo MUNICIPALIDAD puede asignar patrullas.');
      } else {
        console.error('Error despachando móvil', error);
        alert('Error al despachar patrulla. Intente nuevamente.');
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
        <div style={{ ...uiStyles.cardContainer, margin: 0, maxWidth: '100%', borderColor: '#fde047', padding: '20px' }}>
          <span style={{ color: '#64748b', fontSize: '11px', fontWeight: 'bold', fontFamily: 'monospace' }}>ALERTAS_EN_CUADRANTE:</span>
          <span style={{ color: '#fde047', fontSize: '28px', fontWeight: '800', display: 'block', marginTop: '5px' }}>
            {alertas.filter(a => !a.despachado).length} REPORTES ACTIVOS
          </span>
        </div>
        <div style={{ ...uiStyles.cardContainer, margin: 0, maxWidth: '100%', borderColor: '#10b981', padding: '20px' }}>
          <span style={{ color: '#64748b', fontSize: '11px', fontWeight: 'bold', fontFamily: 'monospace' }}>PATRULLAS_DISPONIBLES:</span>
          <span style={{ color: '#10b981', fontSize: '28px', fontWeight: '800', display: 'block', marginTop: '5px' }}>04 UNIDADES EN MAIPÚ</span>
        </div>
        <div style={{ ...uiStyles.cardContainer, margin: 0, maxWidth: '100%', borderColor: '#38bdf8', padding: '20px' }}>
          <span style={{ color: '#64748b', fontSize: '11px', fontWeight: 'bold', fontFamily: 'monospace' }}>OCUPACIÓN CANIL MUNICIPAL:</span>
          <span style={{ color: '#38bdf8', fontSize: '28px', fontWeight: '800', display: 'block', marginTop: '5px' }}>42% [21/50 CUPOS]</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '30px' }}>
        <div style={{ ...uiStyles.cardContainer, margin: 0, maxWidth: '100%' }}>
          <h3 style={{ color: '#fde047', fontSize: '18px', margin: 0 }}>Consola Operativa Municipal (Seguridad Pública)</h3>
          <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '20px' }}>Órdenes de búsqueda georreferenciadas ingresadas al ms-reportes.</p>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', color: '#f8fafc' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155', textTransform: 'uppercase', fontSize: '11px', color: '#64748b', textAlign: 'left' }}>
                <th style={{ padding: '12px' }}>ID Ticket</th>
                <th style={{ padding: '12px' }}>Mascota</th>
                <th style={{ padding: '12px' }}>Sector Avistado</th>
                <th style={{ padding: '12px' }}>Prioridad</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Logística de Acción</th>
              </tr>
            </thead>
            <tbody>
              {alertas.map(a => (
                <tr key={a.id} style={{ borderBottom: '1px solid #1e293b' }}>
                  <td style={{ padding: '14px 12px', fontFamily: 'monospace', color: '#64748b' }}>TK-{a.id.substring(a.id.length - 4).toUpperCase()}</td>
                  <td style={{ padding: '14px 12px', fontWeight: 'bold' }}>{a.mascota}</td>
                  <td style={{ padding: '14px 12px', color: '#94a3b8' }}>{a.sector}</td>
                  <td style={{ padding: '14px 12px', color: a.prioridad === 'ALTA' ? '#ef4444' : '#fde047', fontSize: '11px', fontWeight: 'bold' }}>{a.prioridad}</td>
                  <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                    {a.despachado ? (
                      <span style={{ color: '#10b981', fontSize: '12px', fontWeight: 'bold' }}>✓ MÓVIL EN DIRECTO</span>
                    ) : (
                      <button onClick={() => despacharMovil(a.id)} style={{ background: '#fde047', color: '#0b0f17', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>ASIGNAR PATRULLA</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ ...uiStyles.cardContainer, margin: 0, maxWidth: '100%', borderColor: '#334155' }}>
          <h3 style={{ color: '#f8fafc', fontSize: '16px', margin: 0 }}>📊 Zonas de Mayor Extravío</h3>
          <p style={{ color: '#64748b', fontSize: '12px', marginBottom: '20px' }}>Simulación de mapa de calor analítico para distribución de patrullas.</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ background: '#0f141c', padding: '10px 15px', borderRadius: '6px', borderLeft: '4px solid #ef4444', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#f8fafc', fontSize: '13px' }}>1. Sector Hospital</span>
              <strong style={{ color: '#ef4444', fontSize: '13px', fontFamily: 'monospace' }}>8 Alertas</strong>
            </div>
            <div style={{ background: '#0f141c', padding: '10px 15px', borderRadius: '6px', borderLeft: '4px solid #fde047', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#f8fafc', fontSize: '13px' }}>2. Av. Las Naciones</span>
              <strong style={{ color: '#fde047', fontSize: '13px', fontFamily: 'monospace' }}>4 Alertas</strong>
            </div>
            <div style={{ background: '#0f141c', padding: '10px 15px', borderRadius: '6px', borderLeft: '4px solid #38bdf8', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#f8fafc', fontSize: '13px' }}>3. Plaza de Maipú</span>
              <strong style={{ color: '#38bdf8', fontSize: '13px', fontFamily: 'monospace' }}>2 Alertas</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
