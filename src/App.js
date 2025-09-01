import logo from './logo.svg';
import './App.css';
import Appbar from './pages/Appbar';
import Router from './pages/Router';

function App() {
  return (
      <div style={{
        background: "linear-gradient(150deg, #B3D9F2 0%, #CCE5F7 50%,rgb(225, 238, 255) 100%)",
        minHeight: '100vh', 
        margin: 0
      }}>
        <Appbar/>
        <Router/>
      </div>   
  );
}

export default App;
