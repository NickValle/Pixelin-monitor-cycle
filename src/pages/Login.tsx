import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeSlash, SignIn } from "phosphor-react";
import { AuthLayout } from "../components/AuthLayout";
import { TurnstileWidget } from "../components/TurnstileWidget";
import { Alert, Field, PillButton } from "../components/ui";
import { supabase } from "../supabase/supabase";
import { tocarClique } from "../lib/som";
import { CAPTCHA_ATIVO } from "../lib/captcha";

interface Mensagem {
  tone: "danger" | "success" | "info";
  texto: string;
}

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [recuperando, setRecuperando] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaNonce, setCaptchaNonce] = useState(0);

  function resetCaptcha() {
    setCaptchaToken("");
    setCaptchaNonce((valor) => valor + 1);
  }

  async function handleLogin(evento: FormEvent) {
    evento.preventDefault();
    setMensagem(null);

    if (CAPTCHA_ATIVO && !captchaToken) {
      setMensagem({
        tone: "danger",
        texto: "Confirme a verificação anti-bot antes de entrar.",
      });
      return;
    }

    setCarregando(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: senha,
      options: {
        captchaToken: CAPTCHA_ATIVO ? captchaToken : undefined,
      },
    });

    if (error) {
      const textoErro = error.message.toLowerCase();
      setMensagem({
        tone: "danger",
        texto: textoErro.includes("captcha")
          ? "A verificação anti-bot expirou ou falhou. Tente novamente."
          : textoErro.includes("email not confirmed")
            ? "Confirme seu e-mail antes de entrar. Procure o link na sua caixa de entrada."
            : "E-mail ou senha incorretos. Confira e tente de novo.",
      });
      resetCaptcha();
      setCarregando(false);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setMensagem({
        tone: "danger",
        texto: "Não foi possível abrir sua conta. Tente de novo.",
      });
      resetCaptcha();
      setCarregando(false);
      return;
    }

    const { data: perfil } = await supabase
      .from("perfis_ciclo")
      .select("data_ultima_menstruacao")
      .eq("id", user.id)
      .maybeSingle();

    setMensagem({ tone: "success", texto: "Tudo certo! Abrindo seu ciclo..." });

    window.setTimeout(() => {
      navigate(perfil?.data_ultima_menstruacao ? "/home" : "/questions");
    }, 700);
  }

  function irParaCadastro() {
    tocarClique();
    navigate("/register");
  }

  async function recuperarSenha() {
    if (!email.trim()) {
      setMensagem({
        tone: "info",
        texto: "Informe seu e-mail para receber o link de recuperação.",
      });
      return;
    }

    if (CAPTCHA_ATIVO && !captchaToken) {
      setMensagem({
        tone: "info",
        texto: "Confirme a verificação anti-bot acima para enviar o link.",
      });
      return;
    }

    setRecuperando(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/redefinir-senha`,
      captchaToken: CAPTCHA_ATIVO ? captchaToken : undefined,
    });

    const captchaFalhou = Boolean(
      error && error.message.toLowerCase().includes("captcha")
    );

    setMensagem(
      error
        ? {
            tone: "danger",
            texto: captchaFalhou
              ? "A verificação anti-bot expirou ou falhou. Tente novamente."
              : "Não foi possível enviar o link agora. Confira o e-mail e tente de novo.",
          }
        : {
            tone: "success",
            texto:
              "Se este e-mail tiver conta, enviamos um link para criar uma nova senha.",
          }
    );
    resetCaptcha();
    setRecuperando(false);
  }

  return (
    <AuthLayout
      tag="login"
      titulo={
        <>
          Que bom
          <br />
          <span className="accent">te ver</span>.
        </>
      }
      descricao="Entre para ver seu ciclo, suas previsões e seus registros."
      rodape={
        <p className="text-sm text-[var(--ink-soft)]">
          Ainda não tem conta?{" "}
          <button
            type="button"
            onClick={irParaCadastro}
            className="inline-flex min-h-11 items-center font-bold text-[var(--ink)] underline decoration-2 underline-offset-4"
          >
            Criar agora
          </button>
        </p>
      }
    >
      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <Field label="E-mail">
          <input
            className="input"
            type="email"
            placeholder="voce@exemplo.com"
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
            autoComplete="email"
            aria-label="E-mail"
            required
          />
        </Field>

        <Field label="Senha">
          <div className="relative">
            <input
              className="input"
              type={mostrarSenha ? "text" : "password"}
              placeholder="sua senha"
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              autoComplete="current-password"
              aria-label="Senha"
              style={{ paddingRight: 52 }}
              required
            />
            <button
              type="button"
              className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-[var(--ink-soft)] hover:bg-[var(--cream)]"
              onClick={() => setMostrarSenha((valor) => !valor)}
              aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
            >
              {mostrarSenha ? (
                <EyeSlash size={19} weight="bold" aria-hidden="true" />
              ) : (
                <Eye size={19} weight="bold" aria-hidden="true" />
              )}
            </button>
          </div>
        </Field>

        <TurnstileWidget key={captchaNonce} onToken={setCaptchaToken} />

        <div className="flex justify-end">
          <button
            type="button"
            onClick={recuperarSenha}
            disabled={recuperando}
            className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--ink)] underline decoration-2 underline-offset-4 disabled:opacity-60"
          >
            {recuperando ? "Enviando..." : "Esqueci minha senha"}
          </button>
        </div>

        {mensagem && (
          <Alert tone={mensagem.tone}>{mensagem.texto}</Alert>
        )}

        <PillButton
          type="submit"
          block
          disabled={carregando || (CAPTCHA_ATIVO && !captchaToken)}
          icon={<SignIn size={18} weight="bold" aria-hidden="true" />}
        >
          {carregando ? "Entrando..." : "Entrar"}
        </PillButton>
      </form>

      <div className="card-footer">
        <strong>Seus dados:</strong> o perfil do ciclo fica na sua conta. Humor,
        sintomas e lembretes ficam salvos neste aparelho.
      </div>

      <p className="mt-4 text-center text-xs text-[var(--ink-soft)]">
        Ao entrar, você concorda em usar o Pixelin como apoio e não como
        diagnóstico.
      </p>
    </AuthLayout>
  );
}
