import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../supabase/supabase";
import type { PerfilCiclo } from "./ciclo";

interface UsePerfilResultado {
  usuario: User | null;
  perfil: PerfilCiclo | null;
  carregando: boolean;
}

/**
 * Carrega usuário + perfil do ciclo e protege as rotas internas:
 * sem sessão → /login; sem perfil preenchido → /questions.
 */
export function usePerfil(): UsePerfilResultado {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<PerfilCiclo | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!ativo) return;

      if (!user) {
        setCarregando(false);
        navigate("/login", { replace: true });
        return;
      }

      setUsuario(user);

      const { data } = await supabase
        .from("perfis_ciclo")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (!ativo) return;

      const perfilCarregado = data as PerfilCiclo | null;

      if (perfilCarregado?.data_ultima_menstruacao) {
        setPerfil(perfilCarregado);
      } else {
        navigate("/questions", { replace: true });
      }

      setCarregando(false);
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [navigate]);

  return { usuario, perfil, carregando };
}
