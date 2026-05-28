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
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/init" element={<InitPage />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </div>
  );
}
