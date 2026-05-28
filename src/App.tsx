import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import InitPage from './pages/InitPage';
import Register from './pages/Register';
import './App.css';

export default function App() {
  return (
    <div className="App">
      <main>
        <Routes>
          <Route path="/" element={<InitPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/home" element={<Home />} />
        </Routes>
      </main>
    </div>
  );
}
