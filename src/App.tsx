import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import InitPage from "./pages/InitPage";
import Register from "./pages/Register";
import Calendar from "./pages/Calendar";
import Questions from "./pages/Questions";
import Lembretes from "./pages/Lembretes";
import Registro from "./pages/Registro";
import Saude from "./pages/Saude";
import Graficos from "./pages/Graficos";
import Configuracoes from "./pages/Configuracoes";
import Parceiro from "./pages/Parceiro";
import RedefinirSenha from "./pages/RedefinirSenha";

export default function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<InitPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/redefinir-senha" element={<RedefinirSenha />} />
        <Route path="/questions" element={<Questions />} />
        <Route path="/home" element={<Home />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/saude" element={<Saude />} />
        <Route path="/graficos" element={<Graficos />} />
        <Route path="/lembretes" element={<Lembretes />} />
        <Route path="/configuracoes" element={<Configuracoes />} />
        <Route path="/parceiro" element={<Parceiro />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
