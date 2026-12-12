import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { PreferenciasProvider } from "./components/PreferenciasProvider";
import { ToastProvider } from "./components/ToastProvider";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <PreferenciasProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </PreferenciasProvider>
    </BrowserRouter>
  </React.StrictMode>
);
