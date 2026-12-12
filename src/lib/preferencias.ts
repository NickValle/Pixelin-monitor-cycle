import { createContext, useContext } from "react";
import { lerJson, salvarJson } from "./storage";

export type Tema = "rosa" | "amarelo" | "roxo" | "azul";
export type Modo = "claro" | "escuro";

export interface Preferencias {
  tema: Tema;
  modo: Modo;
  nome: string;
}

export interface PreferenciasContextValue extends Preferencias {
  setTema: (tema: Tema) => void;
  setModo: (modo: Modo) => void;
  setNome: (nome: string) => void;
  alternarModo: () => void;
}

const CHAVE_PREFERENCIAS = "pixelin:preferencias";

const PREFERENCIAS_PADRAO: Preferencias = {
  tema: "rosa",
  modo: "claro",
  nome: "",
};

export const TEMAS_DISPONIVEIS: {
  id: Tema;
  nome: string;
  cores: [string, string, string];
}[] = [
  { id: "rosa", nome: "Rosa", cores: ["#FF6BA8", "#FFB6D3", "#FFD6E7"] },
  { id: "amarelo", nome: "Amarelo", cores: ["#FFC21A", "#FFE08A", "#FFF0C2"] },
  { id: "roxo", nome: "Roxo", cores: ["#8B6CEF", "#C9B6F5", "#E4DAFB"] },
  { id: "azul", nome: "Azul", cores: ["#4F8CFF", "#A9C7FF", "#D3E2FF"] },
];

export const PreferenciasContext =
  createContext<PreferenciasContextValue | null>(null);

export function lerPreferencias(): Preferencias {
  const salvas = lerJson<Partial<Preferencias>>(CHAVE_PREFERENCIAS, {});
  const temaValido = TEMAS_DISPONIVEIS.some((t) => t.id === salvas.tema);
  return {
    tema: temaValido ? (salvas.tema as Tema) : PREFERENCIAS_PADRAO.tema,
    modo: salvas.modo === "escuro" ? "escuro" : "claro",
    nome: typeof salvas.nome === "string" ? salvas.nome.slice(0, 40) : "",
  };
}

export function salvarPreferencias(preferencias: Preferencias): void {
  salvarJson(CHAVE_PREFERENCIAS, preferencias);
}

export function aplicarPreferencias(preferencias: Preferencias): void {
  const el = document.documentElement;
  el.dataset.theme = preferencias.tema;
  el.dataset.mode = preferencias.modo === "escuro" ? "dark" : "light";
  el.style.colorScheme = preferencias.modo === "escuro" ? "dark" : "light";
}

export function usePreferencias(): PreferenciasContextValue {
  const contexto = useContext(PreferenciasContext);
  if (!contexto) {
    throw new Error(
      "usePreferencias precisa estar dentro de <PreferenciasProvider>."
    );
  }
  return contexto;
}
