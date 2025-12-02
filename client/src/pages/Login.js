import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';
import FaceCapture from '../components/FaceCapture';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [faceData, setFaceData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [photosFound, setPhotosFound] = useState([]);
  const [totalPhotos, setTotalPhotos] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState('');

  const handleFaceCapture = (capturedFaceData) => {
    setFaceData(capturedFaceData);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!faceData) {
      setError('Debes capturar tu rostro para verificar tu identidad');
      return;
    }

    setSubmitting(true);

    try {
      const loginData = {
        email: formData.email,
        password: formData.password,
        face_descriptor: faceData.descriptor,
        face_image: faceData.image
      };

      const response = await axios.post(
        'http://localhost:8000/api/login',
        loginData,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.status === 200) {
        if (response.data.token) {
          localStorage.setItem('authToken', response.data.token);
        }

        setPhotosFound(response.data.photos_found || []);
        setTotalPhotos(response.data.total_photos || 0);
        setShowHistory(true);
      }

    } catch (err) {
      if (err.response) {
        const status = err.response.status;

        if (status === 401) {
          setError('Credenciales incorrectas o rostro no reconocido');
        } else if (status === 404) {
          setError('Usuario no encontrado');
        } else {
          setError(err.response.data.detail || 'Error al iniciar sesión');
        }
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
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Iniciar Sesión</h1>

      {!showHistory ? (
        <>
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

            <div style={{
              padding: '15px',
              backgroundColor: '#f9f9f9',
              borderRadius: '5px',
              marginBottom: '15px'
            }}>
              <h3 style={{ marginTop: 0 }}>Verificación Facial</h3>

              <FaceCapture
                onCapture={handleFaceCapture}
                buttonText="Capturar para Login"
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
                backgroundColor: submitting || !faceData ? '#ccc' : '#2196F3',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: submitting || !faceData ? 'not-allowed' : 'pointer',
                width: '100%'
              }}
            >
              {submitting ? 'Verificando...' : 'Iniciar Sesión'}
            </button>
          </form>
        </>
      ) : (
        <div>
          <h2>Login Exitoso</h2>

          <div style={{ marginTop: '20px' }}>
            <h3>Fotos Encontradas</h3>
            <p style={{ color: '#666', marginBottom: '20px' }}>
              Se encontraron {totalPhotos} foto{totalPhotos !== 1 ? 's' : ''} donde apareces
            </p>

            {photosFound.length > 0 ? (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: '15px'
              }}>
                {photosFound.map((photo, index) => (
                  <div
                    key={index}
                    style={{
                      border: '2px solid #2196F3',
                      borderRadius: '8px',
                      padding: '10px',
                      backgroundColor: '#f5f5f5'
                    }}
                  >
                    <img
                      src={photo.url}
                      alt={photo.filename}
                      style={{
                        width: '100%',
                        height: '200px',
                        objectFit: 'cover',
                        borderRadius: '5px',
                        marginBottom: '8px'
                      }}
                    />
                    <div style={{ fontSize: '12px' }}>
                      <div style={{
                        fontWeight: 'bold',
                        color: '#1976d2',
                        marginBottom: '5px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {photo.filename}
                      </div>
                      <div style={{ color: '#666' }}>
                        Similitud: {photo.similarity}%
                      </div>
                      {photo.total_faces > 1 && (
                        <div style={{ color: '#999', fontSize: '11px', marginTop: '3px' }}>
                          {photo.total_faces} personas en la foto
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                padding: '40px',
                textAlign: 'center',
                backgroundColor: '#f5f5f5',
                borderRadius: '8px',
                color: '#666'
              }}>
                <p>No se encontraron fotos donde aparezcas</p>
                <p style={{ fontSize: '14px', marginTop: '10px' }}>
                  Asegúrate de que haya fotos en el directorio configurado
                </p>
              </div>
            )}
          </div>

          <div style={{ marginTop: '30px', textAlign: 'center' }}>
            <Link
              to="/"
              style={{
                display: 'inline-block',
                padding: '12px 30px',
                backgroundColor: '#2196F3',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '5px',
                fontWeight: 'bold'
              }}
            >
              Ir al Inicio
            </Link>
          </div>
        </div>
      )}

      <p style={{ marginTop: '20px', textAlign: 'center' }}>
        ¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link>
      </p>
      <div style={{ textAlign: 'center' }}>
        <Link to="/">Volver al inicio</Link>
      </div>
    </div>
  );
}

export default Login;
