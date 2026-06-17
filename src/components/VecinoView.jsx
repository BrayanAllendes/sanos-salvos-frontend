import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { uiStyles } from '../App';

const API_URL = 'http://localhost:8080/api/mascotas';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token_sanos_y_salvos');
  return { headers: { Authorization: `Bearer ${token}` } };
};

const POSICION_MAIPU = [-33.5104, -70.7572];

export default function VecinoView() {
  const [subPestana, setSubPestana] = useState('mis_mascotas');
  const [coordenadas, setCoordenadas] = useState(null);
  
  const [mascotas, setMascotas] = useState([]);
  
  const [mascotaAReportar, setMascotaAReportar] = useState(null);

  const [reportesComunales, setReportesComunales] = useState([]);

  const [form, setForm] = useState({ nombre: '', raza: '', color: '', tamano: 'Mediano', edad: '', descripcion: '' });

  const fetchMascotas = async () => {
    try {
      const { data } = await axios.get(API_URL, getAuthHeaders());
      const userId = localStorage.getItem('id_usuario_sanos_y_salvos');
      setMascotas(data.filter(m => String(m.idDueno) === String(userId)));
      
      const resEstado = await axios.get(`${API_URL}/estado/Buscado 🚨`, getAuthHeaders());
      setReportesComunales(resEstado.data.map(m => ({
        id: m.id, nombre: m.nombre, raza: m.tipo, sector: m.sector || 'Sector no especificado', fecha: 'Activo'
      })));
    } catch (error) {
      console.error('Error fetching mascotas', error);
    }
  };

  useEffect(() => {
    fetchMascotas();
  }, []);

  const iniciarReportePerdida = (pet) => {
    setMascotaAReportar(pet);
    setSubPestana('ver_mapa');
    alert(`🚨 Modo Reporte Activado para ${pet.nombre}. Selecciona el punto en el mapa.`);
  };

  const DetectorClicMapa = () => {
    useMapEvents({ click(e) { setCoordenadas([e.latlng.lat, e.latlng.lng]); } });
    return null;
  };

  const finalizarReportePerdida = async () => {
    if (!coordenadas) return alert("Por favor, marca el punto en el mapa primero.");
    try {
      const mascotaActualizada = { 
        ...mascotaAReportar, 
        estado: 'Buscado 🚨',
        latitud: coordenadas[0],
        longitud: coordenadas[1]
      };
      await axios.put(`${API_URL}/${mascotaAReportar.id}`, mascotaActualizada, getAuthHeaders());
      alert(`Alerta georreferenciada despachada para ${mascotaAReportar.nombre}.`);
      setMascotaAReportar(null);
      setCoordenadas(null);
      setSubPestana('mis_mascotas');
      fetchMascotas();
    } catch (error) {
      console.error('Error reportando pérdida', error);
      alert('Error al reportar pérdida');
    }
  };

  const agregarMascota = async (e) => {
    e.preventDefault();
    const userId = localStorage.getItem('id_usuario_sanos_y_salvos');
    const nueva = { 
      nombre: form.nombre, 
      tipo: form.raza, 
      estado: 'A salvo', 
      chip: Math.floor(100000 + Math.random() * 900000).toString(),
      descripcion: `Color: ${form.color}, Tamaño: ${form.tamano}, Edad: ${form.edad}. ${form.descripcion || 'Sin notas adicionales'}`,
      idDueno: userId ? parseInt(userId) : 1
    };
    try {
      await axios.post(API_URL, nueva, getAuthHeaders());
      setForm({ nombre: '', raza: '', color: '', tamano: 'Mediano', edad: '', descripcion: '' });
      alert('Mascota inscrita con su ficha morfológica completa.');
      fetchMascotas();
    } catch (error) {
      console.error('Error agregando mascota', error);
      alert('Error al agregar mascota');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', borderBottom: '1px solid #1e293b', marginBottom: '25px', gap: '10px' }}>
        <button onClick={() => { setSubPestana('mis_mascotas'); setMascotaAReportar(null); setCoordenadas(null); }} style={{ padding: '12px 20px', background: subPestana === 'mis_mascotas' ? '#1e293b' : 'transparent', color: subPestana === 'mis_mascotas' ? '#38bdf8' : '#64748b', border: 'none', borderBottom: subPestana === 'mis_mascotas' ? '3px solid #38bdf8' : '3px solid transparent', cursor: 'pointer', fontWeight: 'bold' }}>
          🗂 PANEL DE MIS MASCOTAS Y REGISTRO
        </button>
        <button onClick={() => setSubPestana('ver_mapa')} style={{ padding: '12px 20px', background: subPestana === 'ver_mapa' ? '#1e293b' : 'transparent', color: subPestana === 'ver_mapa' ? '#38bdf8' : '#64748b', border: 'none', borderBottom: subPestana === 'ver_mapa' ? '3px solid #38bdf8' : '3px solid transparent', cursor: 'pointer', fontWeight: 'bold' }}>
          📍 GEOLOCALIZACIÓN DE ALERTAS (MAPA)
        </button>
      </div>

      {subPestana === 'mis_mascotas' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '30px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            <div style={{ ...uiStyles.cardContainer, margin: '0', maxWidth: '100%' }}>
              <h3 style={{ color: '#f8fafc', fontSize: '18px', margin: 0 }}>Tus Mascotas Protegidas</h3>
              <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '20px' }}>Registros con descriptor morfológico para cruce de algoritmos.</p>
              
              {mascotas.map(m => (
                <div key={m.id} style={{ background: '#0f141c', border: '1px solid #1e293b', padding: '18px', borderRadius: '10px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ color: '#f8fafc', margin: '0 0 4px 0', fontSize: '16px' }}>{m.nombre}</h4>
                    <p style={{ color: '#64748b', margin: '2px 0', fontSize: '13px' }}>
                      <strong>Raza:</strong> {m.tipo}
                    </p>
                    <p style={{ color: '#38bdf8', margin: '6px 0 0 0', fontSize: '12px', fontFamily: 'monospace' }}>
                      Chip: {m.chip} {m.descripcion && `• Obs: "${m.descripcion}"`}
                    </p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
                    <span style={{ 
                      color: m.estado === 'A salvo' ? uiStyles.colors.success : '#ef4444', 
                      fontSize: '11px', fontWeight: 'bold',
                      background: m.estado === 'A salvo' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      padding: '4px 10px', borderRadius: '6px', fontFamily: 'monospace'
                    }}>
                      {m.estado.toUpperCase()}
                    </span>
                    {m.estado === 'A salvo' && (
                      <button 
                        onClick={() => iniciarReportePerdida(m)}
                        style={{ background: 'transparent', border: 'none', color: '#f43f5e', fontSize: '12px', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
                      >
                        Reportar Pérdida
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ ...uiStyles.cardContainer, margin: 0, maxWidth: '100%', borderColor: '#334155' }}>
              <h3 style={{ color: '#94a3b8', fontSize: '14px', margin: '0 0 10px 0' }}>⚠️ Red de Avisos Comunitarios Maipú</h3>
              {reportesComunales.map(r => (
                <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', background: '#0b0f19', padding: '10px 15px', borderRadius: '6px', marginBottom: '8px', border: '1px solid #1e293b' }}>
                  <span style={{ color: '#f8fafc', fontSize: '13px' }}>🚨 Buscan a <strong>{r.nombre}</strong> ({r.raza})</span>
                  <span style={{ color: '#38bdf8', fontSize: '12px', fontFamily: 'monospace' }}>{r.sector}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...uiStyles.cardContainer, margin: 0, maxWidth: '100%' }}>
            <h3 style={{ color: '#f8fafc', fontSize: '18px', margin: 0 }}>Ficha de Inscripción Animal</h3>
            <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '25px' }}>Ingresa los rasgos morfológicos requeridos por el sistema central.</p>
            
            <form onSubmit={agregarMascota}>
              <div style={{ marginBottom: '16px' }}>
                <label style={uiStyles.label}>NOMBRE DE LA MASCOTA</label>
                <input type="text" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Ej: Zeus" required style={uiStyles.input} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '16px' }}>
                <div>
                  <label style={uiStyles.label}>RAZA / ESPECIE</label>
                  <input type="text" value={form.raza} onChange={e => setForm({...form, raza: e.target.value})} placeholder="Ej: Pitbull" required style={uiStyles.input} />
                </div>
                <div>
                  <label style={uiStyles.label}>COLOR / PATRÓN</label>
                  <input type="text" value={form.color} onChange={e => setForm({...form, color: e.target.value})} placeholder="Ej: Negro/Blanco" required style={uiStyles.input} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '16px' }}>
                <div>
                  <label style={uiStyles.label}>TAMAÑO ESTIMADO</label>
                  <select value={form.tamano} onChange={e => setForm({...form, tamano: e.target.value})} style={{ ...uiStyles.input, background: '#0f141c', color: '#f8fafc' }}>
                    <option value="Pequeño">Pequeño (Ej: Poodle)</option>
                    <option value="Mediano">Mediano (Ej: Quiltro)</option>
                    <option value="Grande">Grande (Ej: Ovejero)</option>
                  </select>
                </div>
                <div>
                  <label style={uiStyles.label}>EDAD APROXIMADA</label>
                  <input type="text" value={form.edad} onChange={e => setForm({...form, edad: e.target.value})} placeholder="Ej: 3 años" style={uiStyles.input} />
                </div>
              </div>

              <div style={{ marginBottom: '25px' }}>
                <label style={uiStyles.label}>DESCRIPCIÓN / SEÑAS PARTICULARES</label>
                <textarea rows="3" value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} placeholder="Ej: Tiene una mancha blanca en el pecho, usa collar azul..." style={{ ...uiStyles.input, resize: 'none', fontFamily: 'inherit' }} />
              </div>

              <button type="submit" style={{ ...uiStyles.button, background: uiStyles.colors.primary }}>INGRESAR REGISTRO VECINAL</button>
            </form>
          </div>
        </div>
      ) : (
        <div style={{ ...uiStyles.cardContainer, margin: '0 auto', maxWidth: '100%', padding: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3 style={{ color: '#f8fafc', margin: 0 }}>
              Fijar Vector de Extravío {mascotaAReportar ? `: ${mascotaAReportar.nombre}` : ''} 📍
            </h3>
            <button 
              onClick={() => { setSubPestana('mis_mascotas'); setMascotaAReportar(null); setCoordenadas(null); }}
              style={{ background: '#374151', color: '#f8fafc', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
            >
              ← CANCELAR / VOLVER
            </button>
          </div>
          <div style={{ height: '420px', borderRadius: '10px', overflow: 'hidden', border: '1px solid #334155', marginBottom: '20px' }}>
            <MapContainer center={POSICION_MAIPU} zoom={14} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
              <DetectorClicMapa />
              {coordenadas && <Marker position={coordenadas} />}
            </MapContainer>
          </div>
          <div style={{ background: '#0f141c', padding: '12px', borderRadius: '6px', border: '1px solid #1e293b', marginBottom: '15px', fontFamily: 'monospace', fontSize: '12px', color: uiStyles.colors.primary, textAlign: 'center' }}>
            VECTOR_DATA // {coordenadas ? `LAT: ${coordenadas[0].toFixed(6)} | LNG: ${coordenadas[1].toFixed(6)}` : 'SISTEMA ESPERANDO CAPTURA GEOGRÁFICA...'}
          </div>
          {mascotaAReportar && (
            <button onClick={finalizarReportePerdida} style={{ ...uiStyles.button, background: '#f43f5e', color: 'white' }}>
              🚨 EMITIR ALERTA GEORREFERENCIADA COMPLETA
            </button>
          )}
        </div>
      )}
    </div>
  );
}