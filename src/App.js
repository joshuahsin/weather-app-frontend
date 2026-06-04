import './App.css';
import Appbar from './pages/Appbar';
import Router from './pages/Router';
import { useLocation } from 'react-router-dom';

function App() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup' || location.pathname === '/verifyEmail' || location.pathname === '/changePassword';

  return (
      <div style={{
        background: "linear-gradient(150deg, #B3D9F2 0%, #CCE5F7 50%,rgb(225, 238, 255) 100%)",
        minHeight: '100vh',
        margin: 0
      }}>
        {!isAuthPage && <Appbar />}
        <Router/>
      </div>
  );
}

export default App;
