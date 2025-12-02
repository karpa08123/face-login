import { Link } from 'react-router-dom';

function Home() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Página Principal</h1>
      <p>Bienvenido a la aplicación</p>
      <nav>
        <Link to="/login" style={{ marginRight: '10px' }}>
          Iniciar Sesión
        </Link>
        <Link to="/register">
          Registrarse
        </Link>
      </nav>
    </div>
  );
}

export default Home;
