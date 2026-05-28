import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import InitPage from "./pages/InitPage";
import Register from "./pages/Register";

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/init" element={<InitPage />} />
        <Route path="/register" element={<Register />} />
        {/* Rota coringa para páginas não encontradas */}
      </Routes>
    </BrowserRouter>
  );
}