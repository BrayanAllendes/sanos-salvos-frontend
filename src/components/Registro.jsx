import React, { useState } from 'react';
import axios from 'axios'; 
import { uiStyles } from '../App';

export default function Registro({ alCambiarVista }) {
  // Estado inicial limpio con el RUT y el Rol incluidos
  const [formData, setFormData] = useState({ 
    nombre: '', 
    rut: '',
    email: '', 
    password: '', 
    rol: 'VECINO' 
  });
  const [loading, setLoading] = useState(false);
  const [inputFoco, setInputFoco] = useState(null);

  const manejarCambio = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const obtenerEstiloInput = (nombreInput) => ({
    ...uiStyles.input,
    borderColor: inputFoco === nombreInput ? uiStyles.colors.success : '#334155',
    boxShadow: inputFoco === nombreInput ? '0 0 0 3px rgba(16, 185, 129, 0.15)' : 'none',
  });

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Petición directa al endpoint real de tu Java a través del Gateway
      await axios.post('http://localhost:8080/api/usuarios/registro', formData);
      
      alert(`¡Operador registrado con éxito! Rol asignado: ${formData.rol}`);
      alCambiarVista('login');
    } catch (error) {
      console.error(error);
      
      let mensajeDetallado = 'No se pudo conectar con el Gateway.';
      if (error.response?.data) {
        if (typeof error.response.data === 'object') {
          mensajeDetallado = Object.entries(error.response.data)
            .map(([campo, mensaje]) => `• ${campo.toUpperCase()}: ${mensaje}`)
            .join('\n');
        } else {
          mensajeDetallado = error.response.data;
        }
      }
      
      alert(`🚨 RECHAZO DE VALIDACIÓN BACKEND (400):\n\n${mensajeDetallado}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ ...uiStyles.cardContainer, maxWidth: '480px', width: '100%', margin: '0' }}>
        
        <h2 style={{ color: uiStyles.colors.textTitle, fontSize: '24px', fontWeight: '800', margin: '0 0 10px 0', textAlign: 'center', fontFamily: 'monospace' }}>
          sanos_salvos // registro
        </h2>
        <p style={{ color: uiStyles.colors.textBody, fontSize: '13px', margin: '0 0 30px 0', textAlign: 'center' }}>
          Registra tus rasgos operativos en el nodo central de Maipú.
        </p>
        
        <form onSubmit={manejarEnvio}>
          {/* Input Nombre */}
          <div style={{ marginBottom: '20px' }}>
            <label style={uiStyles.label}>NOMBRE COMPLETO</label>
            <input 
              type="text" 
              name="nombre" 
              value={formData.nombre} 
              onChange={manejarCambio} 
              onFocus={() => setInputFoco('nombre')}
              onBlur={() => setInputFoco(null)}
              placeholder="Ej: Julian Alvarez"
              required 
              style={obtenerEstiloInput('nombre')} 
            />
          </div>

          {/* Input RUT (Obligatorio para Java) */}
          <div style={{ marginBottom: '20px' }}>
            <label style={uiStyles.label}>RUT (CON GUION Y DÍGITO VERIFICADOR)</label>
            <input 
              type="text" 
              name="rut" 
              value={formData.rut} 
              onChange={manejarCambio} 
              onFocus={() => setInputFoco('rut')}
              onBlur={() => setInputFoco(null)}
              placeholder="Ej: 12345678-9"
              required 
              style={obtenerEstiloInput('rut')} 
            />
          </div>

          {/* Input Correo */}
          <div style={{ marginBottom: '20px' }}>
            <label style={uiStyles.label}>CORREO ELECTRÓNICO</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={manejarCambio} 
              onFocus={() => setInputFoco('email')}
              onBlur={() => setInputFoco(null)}
              placeholder="usuario@correo.com"
              required 
              style={obtenerEstiloInput('email')} 
            />
          </div>

          {/* Input Contraseña */}
          <div style={{ marginBottom: '20px' }}>
            <label style={uiStyles.label}>CONTRASEÑA</label>
            <input 
              type="password" 
              name="password" 
              value={formData.password} 
              onChange={manejarCambio} 
              onFocus={() => setInputFoco('password')}
              onBlur={() => setInputFoco(null)}
              placeholder="••••••••"
              required 
              style={obtenerEstiloInput('password')} 
            />
          </div>

          {/* Selector de Roles Operativos */}
          <div style={{ marginBottom: '35px' }}>
            <label style={uiStyles.label}>NIVEL DE ACCESO / ROL ASIGNADO</label>
            <select
              name="rol"
              value={formData.rol}
              onChange={manejarCambio}
              onFocus={() => setInputFoco('rol')}
              onBlur={() => setInputFoco(null)}
              style={{
                ...obtenerEstiloInput('rol'),
                background: '#0f141c',
                color: '#f8fafc',
                cursor: 'pointer'
              }}
            >
              <option value="VECINO">VECINO (Módulo de Alertas y Fichas)</option>
              <option value="VETERINARIO">VETERINARIO (Lector RFID y Salud Animal)</option>
              <option value="MUNICIPALIDAD">MUNICIPALIDAD (Consola de Despacho y KPI)</option>
            </select>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            style={{ 
              ...uiStyles.button, 
              background: loading ? '#334155' : uiStyles.colors.success,
              color: '#0b0f17',
              fontWeight: 'bold'
            }}
            onMouseOver={(e) => !loading && (e.target.style.background = '#34d399')}
            onMouseOut={(e) => !loading && (e.target.style.background = uiStyles.colors.success)}
          >
            {loading ? 'CREANDO CREDENCIALES...' : 'REGISTRAR OPERADOR'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '25px', fontSize: '14px', color: uiStyles.colors.textBody }}>
          ¿Ya tienes cuenta? <span onClick={() => alCambiarVista('login')} style={{ color: uiStyles.colors.success, cursor: 'pointer', fontWeight: '600', textDecoration: 'underline' }}>Inicia sesión</span>
        </p>
        
      </div>
    </div>
  );
}