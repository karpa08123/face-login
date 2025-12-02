import { useState, useRef, useEffect } from 'react';
import * as faceapi from 'face-api.js';

function FaceCapture({ onCapture, buttonText = "Capturar Rostro" }) {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState('');
  const [capturing, setCapturing] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    loadModels();
    return () => {
      stopCamera();
    };
  }, []);

  const loadModels = async () => {
    try {
      const MODEL_URL = '/models';

      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
      await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);

      setModelsLoaded(true);
      setError('');
    } catch (err) {
      setError('Error al cargar modelos de reconocimiento facial');
    }
  };

  const startCamera = async () => {
    try {
      setError('');

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      setError('No se pudo acceder a la cámara');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setCameraActive(false);
    }
  };

  const captureFace = async () => {
    if (!videoRef.current) {
      setError('Video no disponible');
      return;
    }

    setCapturing(true);
    setError('');

    try {
      const detections = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detections) {
        setError('No se detectó ningún rostro');
        setCapturing(false);
        return;
      }

      const canvas = canvasRef.current;
      const displaySize = {
        width: videoRef.current.videoWidth,
        height: videoRef.current.videoHeight
      };

      faceapi.matchDimensions(canvas, displaySize);
      const resizedDetections = faceapi.resizeResults(detections, displaySize);
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
      faceapi.draw.drawDetections(canvas, resizedDetections);

      const imageCanvas = document.createElement('canvas');
      imageCanvas.width = videoRef.current.videoWidth;
      imageCanvas.height = videoRef.current.videoHeight;
      imageCanvas.getContext('2d').drawImage(videoRef.current, 0, 0);
      const imageBase64 = imageCanvas.toDataURL('image/jpeg');

      const faceData = {
        descriptor: Array.from(detections.descriptor),
        image: imageBase64,
        landmarks: detections.landmarks.positions.map(p => ({ x: p.x, y: p.y }))
      };

      onCapture(faceData);

      setTimeout(() => {
        stopCamera();
      }, 1000);

    } catch (err) {
      setError('Error al capturar rostro');
    } finally {
      setCapturing(false);
    }
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      {error && (
        <div style={{
          padding: '10px',
          backgroundColor: '#ffebee',
          color: '#c62828',
          borderRadius: '5px',
          marginBottom: '10px',
          fontSize: '14px'
        }}>
          {error}
        </div>
      )}

      <div style={{ position: 'relative', marginBottom: '10px' }}>
        <video
          ref={videoRef}
          autoPlay
          muted
          style={{
            width: '100%',
            maxWidth: '640px',
            border: '2px solid #333',
            borderRadius: '5px',
            display: cameraActive ? 'block' : 'none'
          }}
        />
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            display: cameraActive ? 'block' : 'none'
          }}
        />

        {!cameraActive && (
          <div style={{
            width: '100%',
            maxWidth: '640px',
            height: '300px',
            backgroundColor: '#ddd',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '5px',
            border: '2px dashed #999'
          }}>
            <p style={{ color: '#666' }}>Cámara no iniciada</p>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        {!cameraActive ? (
          <button
            type="button"
            onClick={startCamera}
            disabled={!modelsLoaded}
            style={{
              padding: '10px 20px',
              backgroundColor: modelsLoaded ? '#4CAF50' : '#ccc',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: modelsLoaded ? 'pointer' : 'not-allowed'
            }}
          >
            Iniciar Cámara
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={captureFace}
              disabled={capturing}
              style={{
                padding: '10px 20px',
                backgroundColor: capturing ? '#ccc' : '#2196F3',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: capturing ? 'not-allowed' : 'pointer'
              }}
            >
              {capturing ? 'Capturando...' : buttonText}
            </button>

            <button
              type="button"
              onClick={stopCamera}
              style={{
                padding: '10px 20px',
                backgroundColor: '#f44336',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              Cancelar
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default FaceCapture;
