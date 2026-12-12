import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Eye, EyeSlash } from "phosphor-react";
import { AuthLayout } from "../components/AuthLayout";
import { Alert, Field, PillButton } from "../components/ui";
import { supabase } from "../supabase/supabase";

interface Mensagem {
  tone: "danger" | "success" | "info" | "warn";
  texto: string;
}

export default function RedefinirSenha() {
  const navigate = useNavigate();
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [semSessao, setSemSessao] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);

  useEffect(() => {
    let ativo = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (ativo) setSemSessao(!data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, sessao) => {
      if (ativo) setSemSessao(!sessao);
    });

    return () => {
      ativo = false;
      subscription.unsubscribe();
    };
  }, []);

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    setMensagem(null);

    if (senha.length < 6) {
      setMensagem({
        tone: "danger",
        texto: "A nova senha precisa ter pelo menos 6 caracteres.",
      });
      return;
    }

    if (senha !== confirmar) {
      setMensagem({
        tone: "danger",
        texto: "As senhas não são iguais. Confira e tente de novo.",
      });
      return;
    }

    setCarregando(true);

    const { error } = await supabase.auth.updateUser({ password: senha });

    if (error) {
      const texto = error.message.toLowerCase();
      const linkExpirado =
        texto.includes("session") ||
        texto.includes("token") ||
        texto.includes("jwt");
      setMensagem({
        tone: "danger",
        texto: linkExpirado
          ? 'Este link expirou ou não é válido. Peça um novo em "Esqueci minha senha".'
          : `Não foi possível salvar: ${error.message}`,
      });
      setCarregando(false);
      return;
    }

    setMensagem({
      tone: "success",
      texto: "Senha atualizada! Entre com a nova senha.",
    });

    await supabase.auth.signOut();
    window.setTimeout(() => navigate("/login", { replace: true }), 1200);
  }

  return (
    <AuthLayout
      tag="nova senha"
      titulo={
        <>
          Escolha uma
          <br />
          <span className="accent">nova senha</span>.
        </>
      }
      descricao="Crie uma senha nova para voltar ao seu ciclo. Depois é só entrar de novo."
      rodape={
        <p className="text-sm text-[var(--ink-soft)]">
          Lembrou a senha?{" "}
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center font-bold text-[var(--ink)] underline decoration-2 underline-offset-4"
          >
            Ir para o login
          </Link>
        </p>
      }
    >
      <form onSubmit={salvar} className="flex flex-col gap-4">
        <Field label="Nova senha" hint="Mínimo de 6 caracteres.">
          <div className="relative">
            <input
              className="input"
              type={mostrarSenha ? "text" : "password"}
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              placeholder="crie a nova senha"
              autoComplete="new-password"
              aria-label="Nova senha"
              style={{ paddingRight: 52 }}
              required
            />
            <button
              type="button"
              className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-[var(--ink-soft)] hover:bg-[var(--cream)]"
              onClick={() => setMostrarSenha((valor) => !valor)}
              aria-label={mostrarSenha ? "Ocultar senhas" : "Mostrar senhas"}
            >
              {mostrarSenha ? (
                <EyeSlash size={19} weight="bold" aria-hidden="true" />
              ) : (
                <Eye size={19} weight="bold" aria-hidden="true" />
              )}
            </button>
          </div>
        </Field>

        <Field label="Confirmar nova senha">
          <input
            className="input"
            type={mostrarSenha ? "text" : "password"}
            value={confirmar}
            onChange={(evento) => setConfirmar(evento.target.value)}
            placeholder="repita a nova senha"
            autoComplete="new-password"
            aria-label="Confirmar nova senha"
            required
          />
        </Field>

        {semSessao && mensagem?.tone !== "success" && (
          <Alert tone="warn" title="Link de recuperação">
            Se você chegou por um link de e-mail, ele pode ter expirado. Peça um
            novo em “Esqueci minha senha” na tela de login.
          </Alert>
        )}

        {mensagem && <Alert tone={mensagem.tone}>{mensagem.texto}</Alert>}

        <PillButton
          type="submit"
          block
          disabled={carregando}
          icon={<Check size={18} weight="bold" aria-hidden="true" />}
        >
          {carregando ? "Salvando..." : "Salvar nova senha"}
        </PillButton>
      </form>

      <div className="card-footer">
        <strong>Dica:</strong> depois de salvar, você vai precisar entrar de
        novo com a senha nova.
      </div>
    </AuthLayout>
  );
}
