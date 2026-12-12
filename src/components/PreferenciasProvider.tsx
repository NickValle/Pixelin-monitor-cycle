import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  PreferenciasContext,
  aplicarPreferencias,
  lerPreferencias,
  salvarPreferencias,
  type Modo,
  type Preferencias,
  type Tema,
} from "../lib/preferencias";

export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState<Preferencias>(() =>
    lerPreferencias()
  );

  useEffect(() => {
    aplicarPreferencias(preferencias);
    salvarPreferencias(preferencias);
  }, [preferencias]);

  const valor = useMemo(
    () => ({
      ...preferencias,
      setTema: (tema: Tema) =>
        setPreferencias((atual) => ({ ...atual, tema })),
      setModo: (modo: Modo) =>
        setPreferencias((atual) => ({ ...atual, modo })),
      setNome: (nome: string) =>
        setPreferencias((atual) => ({ ...atual, nome: nome.slice(0, 40) })),
      alternarModo: () =>
        setPreferencias((atual) => ({
          ...atual,
          modo: atual.modo === "claro" ? "escuro" : "claro",
        })),
    }),
    [preferencias]
  );

  return (
    <PreferenciasContext.Provider value={valor}>
      {children}
    </PreferenciasContext.Provider>
  );
}
