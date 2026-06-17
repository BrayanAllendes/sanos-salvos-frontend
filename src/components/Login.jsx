import React, { useState } from 'react';
import axios from 'axios';
import { uiStyles } from '../App';

export default function Login({ alLoguear, alCambiarVista }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [inputFoco, setInputFoco] = useState(null);

  const manejarCambio = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const obtenerEstiloInput = (nombreInput) => ({
    ...uiStyles.input,
    borderColor: inputFoco === nombreInput ? uiStyles.colors.primary : '#334155',
    boxShadow: inputFoco === nombreInput ? '0 0 0 3px rgba(56, 189, 248, 0.15)' : 'none',
  });

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Conexión real apuntando a tu endpoint del UsuarioController a través del Gateway
      const respuesta = await axios.post('http://localhost:8080/api/usuarios/login', formData);
      
      // Capturamos el token y el rol real del backend
      const { token, role, id } = respuesta.data; 
      
      if (token && role) {
        localStorage.setItem('token_sanos_y_salvos', token);
        localStorage.setItem('rol_sanos_y_salvos', role);
        localStorage.setItem('id_usuario_sanos_y_salvos', id);
        alLoguear(token, role);
      } else {
        alert('Respuesta incompleta del servidor.');
      }
    } catch (error) {
      console.error(error);
      alert('Error de autenticación. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ ...uiStyles.cardContainer, maxWidth: '450px', width: '100%', margin: '0' }}>
        <h2 style={{ color: uiStyles.colors.textTitle, fontSize: '24px', fontWeight: '800', margin: '0 0 10px 0', textAlign: 'center', fontFamily: 'monospace' }}>
          sanos_salvos // login
        </h2>
        <p style={{ color: uiStyles.colors.textBody, fontSize: '13px', margin: '0 0 30px 0', textAlign: 'center' }}>
          Ingresa tus credenciales verificadas.
        </p>
        
        <form onSubmit={manejarEnvio}>
          <div style={{ marginBottom: '20px' }}>
            <label style={uiStyles.label}>CORREO ELECTRÓNICO</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={manejarCambio} 
              onFocus={() => setInputFoco('email')}
              onBlur={() => setInputFoco(null)}
              placeholder="brayan@vecino.cl"
              required 
              style={obtenerEstiloInput('email')} 
            />
          </div>
          <div style={{ marginBottom: '30px' }}>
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
          <button 
            type="submit" 
            disabled={loading} 
            style={{ 
              ...uiStyles.button, 
              background: loading ? '#334155' : uiStyles.colors.primary,
              fontWeight: 'bold'
            }}
            onMouseOver={(e) => !loading && (e.target.style.background = '#7dd3fc')}
            onMouseOut={(e) => !loading && (e.target.style.background = uiStyles.colors.primary)}
          >
            {loading ? 'IDENTIFICANDO...' : 'INICIAR SESIÓN'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '25px', fontSize: '14px', color: uiStyles.colors.textBody }}>
          ¿No tienes cuenta? <span onClick={() => alCambiarVista('registro')} style={{ color: uiStyles.colors.primary, cursor: 'pointer', fontWeight: '600', textDecoration: 'underline' }}>Regístrate</span>
        </p>
      </div>
    </div>
  );
}