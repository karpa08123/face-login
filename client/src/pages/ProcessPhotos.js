import { useState } from 'react';
import * as faceapi from 'face-api.js';
import axios from 'axios';

function ProcessPhotos() {
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState('');
  const [results, setResults] = useState([]);

  const processPhotosDirectory = async () => {
    setProcessing(true);
    setProgress('Cargando modelos...');

    try {
      // Cargar modelos
      await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
      await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
      await faceapi.nets.faceRecognitionNet.loadFromUri('/models');

      setProgress('Obteniendo lista de fotos...');

      // Obtener lista de fotos del directorio
      const photosResponse = await axios.get('http://localhost:8000/api/list-photos');
      const photos = photosResponse.data.photos;

      setProgress(`Procesando ${photos.length} fotos...`);

      const descriptors = {};

      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        setProgress(`Procesando ${i + 1}/${photos.length}: ${photo.filename}`);

        try {
          // Cargar imagen
          const img = await faceapi.fetchImage(`http://localhost:8000/photos/${photo.filename}`);

          // Detectar todas las caras
          const detections = await faceapi
            .detectAllFaces(img, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceDescriptors();

          if (detections.length > 0) {
            descriptors[photo.filename] = {
              faces: detections.map((detection, idx) => ({
                descriptor: Array.from(detection.descriptor),
                location: detection.detection.box
              }))
            };

            setResults(prev => [...prev, {
              filename: photo.filename,
              faces: detections.length,
              status: 'success'
            }]);
          } else {
            setResults(prev => [...prev, {
              filename: photo.filename,
              faces: 0,
              status: 'no_face'
            }]);
          }

        } catch (err) {
          console.error(`Error procesando ${photo.filename}:`, err);
          setResults(prev => [...prev, {
            filename: photo.filename,
            faces: 0,
            status: 'error'
          }]);
        }
      }

      // Guardar descriptores en el backend
      setProgress('Guardando descriptores...');
      await axios.post('http://localhost:8000/api/save-descriptors', {
        descriptors: descriptors
      });

      setProgress(`¡Completado! Procesadas ${photos.length} fotos.`);

    } catch (error) {
      console.error('Error:', error);
      setProgress('Error procesando fotos: ' + error.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Procesar Fotos</h1>
      <p>Esta herramienta procesa todas las fotos en el directorio y extrae los descriptores faciales.</p>

      <button
        onClick={processPhotosDirectory}
        disabled={processing}
        style={{
          padding: '15px 30px',
          backgroundColor: processing ? '#ccc' : '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: processing ? 'not-allowed' : 'pointer',
          fontSize: '16px'
        }}
      >
        {processing ? 'Procesando...' : 'Iniciar Procesamiento'}
      </button>

      {progress && (
        <div style={{
          marginTop: '20px',
          padding: '15px',
          backgroundColor: '#f0f0f0',
          borderRadius: '5px'
        }}>
          {progress}
        </div>
      )}

      {results.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3>Resultados:</h3>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {results.map((result, idx) => (
              <div
                key={idx}
                style={{
                  padding: '10px',
                  margin: '5px 0',
                  backgroundColor: result.status === 'success' ? '#e8f5e9' : '#ffebee',
                  borderRadius: '3px',
                  fontSize: '14px'
                }}
              >
                <strong>{result.filename}</strong>: {result.faces} cara(s) detectada(s)
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProcessPhotos;
