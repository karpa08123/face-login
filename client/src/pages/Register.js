import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';
import FaceCapture from '../components/FaceCapture';

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [faceData, setFaceData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleFaceCapture = (capturedFaceData) => {
    setFaceData(capturedFaceData);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (!faceData) {
      setError('Debes capturar tu rostro antes de registrarte');
      return;
    }

    setSubmitting(true);

    try {
      const registrationData = {
        nombre: formData.nombre,
        email: formData.email,
        password: formData.password,
        face_descriptor: faceData.descriptor,
        face_image: faceData.image,
        face_landmarks: faceData.landmarks
      };

      await axios.post(
        'http://localhost:8000/api/register',
        registrationData,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      navigate('/login');

    } catch (err) {
      if (err.response) {
        setError(err.response.data.detail || 'Error al registrar');
      } else if (err.request) {
        setError('No se pudo conectar con el servidor');
      } else {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Crear Cuenta</h1>

      {error && (
        <div style={{
          padding: '10px',
          backgroundColor: '#ffebee',
          color: '#c62828',
          borderRadius: '5px',
          marginBottom: '15px'
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label>Nombre:</label>
          <input
            type="text"
            value={formData.nombre}
            onChange={(e) => setFormData({...formData, nombre: e.target.value})}
            style={{ width: '100%', padding: '8px' }}
            required
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Email:</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            style={{ width: '100%', padding: '8px' }}
            required
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Contraseña:</label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            style={{ width: '100%', padding: '8px' }}
            required
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Confirmar Contraseña:</label>
          <input
            type="password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
            style={{ width: '100%', padding: '8px' }}
            required
          />
        </div>

        <div style={{
          padding: '15px',
          backgroundColor: '#f9f9f9',
          borderRadius: '5px',
          marginBottom: '15px'
        }}>
          <h3 style={{ marginTop: 0 }}>Verificación Facial</h3>

          <FaceCapture
            onCapture={handleFaceCapture}
            buttonText="Capturar para Registro"
          />

          {faceData && (
            <div style={{
              padding: '10px',
              backgroundColor: '#e8f5e9',
              borderRadius: '5px',
              marginTop: '10px'
            }}>
              Rostro capturado correctamente
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting || !faceData}
          style={{
            padding: '10px 20px',
            backgroundColor: submitting || !faceData ? '#ccc' : '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: submitting || !faceData ? 'not-allowed' : 'pointer',
            width: '100%'
          }}
        >
          {submitting ? 'Registrando...' : 'Registrarse'}
        </button>
      </form>

      <p style={{ marginTop: '20px', textAlign: 'center' }}>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
      </p>
      <div style={{ textAlign: 'center' }}>
        <Link to="/">Volver al inicio</Link>
      </div>
    </div>
  );
}

export default Register;
