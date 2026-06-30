import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import InitPage from "./pages/InitPage";
import Register from "./pages/Register";
import Calendar from "./pages/Calendar";
import Questions from "./pages/Questions";
import Lembretes from "./pages/Lembretes";

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<InitPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<Home />} />
        <Route path="/calendar" element={<Calendar onVoltar={() => window.history.back()} />} />
        <Route path="/questions" element={<Questions />} />
        <Route path="/lembretes" element={<Lembretes />} />
      </Routes>
    </BrowserRouter>
  );
}