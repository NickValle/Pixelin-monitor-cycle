import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeSlash, UserPlus } from "phosphor-react";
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

export default function Register() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaNonce, setCaptchaNonce] = useState(0);

  function resetCaptcha() {
    setCaptchaToken("");
    setCaptchaNonce((valor) => valor + 1);
  }

  async function cadastrar(evento: FormEvent) {
    evento.preventDefault();
    setMensagem(null);

    if (CAPTCHA_ATIVO && !captchaToken) {
      setMensagem({
        tone: "danger",
        texto: "Confirme a verificação anti-bot antes de continuar.",
      });
      return;
    }

    if (senha.length < 6) {
      setMensagem({
        tone: "danger",
        texto: "Sua senha precisa ter pelo menos 6 caracteres.",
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

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: senha,
      options: {
        emailRedirectTo: `${window.location.origin}/questions`,
        captchaToken: CAPTCHA_ATIVO ? captchaToken : undefined,
      },
    });

    if (error) {
      const texto = error.message.toLowerCase();
      if (
        texto.includes("already registered") ||
        texto.includes("already exists") ||
        texto.includes("email already taken")
      ) {
        setMensagem({
          tone: "danger",
          texto: "Esse e-mail já tem conta. Tente entrar em vez de cadastrar.",
        });
      } else if (texto.includes("captcha")) {
        setMensagem({
          tone: "danger",
          texto: "A verificação anti-bot expirou ou falhou. Tente novamente.",
        });
      } else if (texto.includes("password") && texto.includes("character")) {
        setMensagem({
          tone: "danger",
          texto: "Senha muito curta! Use pelo menos 6 caracteres.",
        });
      } else {
        setMensagem({
          tone: "danger",
          texto: `Não foi possível cadastrar: ${error.message}`,
        });
      }
      resetCaptcha();
      setCarregando(false);
      return;
    }

    if (data.session) {
      setMensagem({
        tone: "success",
        texto: "Cadastro feito! Agora me conta sobre seu ciclo...",
      });
      window.setTimeout(() => navigate("/questions"), 800);
      return;
    }

    const jaExiste =
      data.user?.identities !== undefined &&
      data.user.identities !== null &&
      data.user.identities.length === 0;

    if (jaExiste) {
      setMensagem({
        tone: "danger",
        texto: "Esse e-mail já tem conta. Tente entrar em vez de cadastrar.",
      });
      resetCaptcha();
      setCarregando(false);
      return;
    }

    setMensagem({
      tone: "success",
      texto:
        "Cadastro criado! Confirme seu e-mail. Se o link não abrir seu onboarding, é só entrar para continuar.",
    });
    window.setTimeout(() => navigate("/login"), 2400);
  }

  function irParaLogin() {
    tocarClique();
    navigate("/login");
  }

  return (
    <AuthLayout
      tag="primeiro passo"
      titulo={
        <>
          Seu ciclo,
          <br />
          <span className="accent">do seu jeito</span>.
        </>
      }
      descricao="Crie sua conta para guardar o perfil do ciclo e começar a ver as previsões."
      rodape={
        <p className="text-sm text-[var(--ink-soft)]">
          Já tem uma conta?{" "}
          <button
            type="button"
            onClick={irParaLogin}
            className="inline-flex min-h-11 items-center font-bold text-[var(--ink)] underline decoration-2 underline-offset-4"
          >
            Entrar
          </button>
        </p>
      }
    >
      <form onSubmit={cadastrar} className="flex flex-col gap-4">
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

        <Field label="Senha" hint="Mínimo de 6 caracteres.">
          <div className="relative">
            <input
              className="input"
              type={mostrarSenha ? "text" : "password"}
              placeholder="crie uma senha"
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              autoComplete="new-password"
              aria-label="Senha"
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

        <Field label="Confirmar senha">
          <input
            className="input"
            type={mostrarSenha ? "text" : "password"}
            placeholder="repita a senha"
            value={confirmar}
            onChange={(evento) => setConfirmar(evento.target.value)}
            autoComplete="new-password"
            aria-label="Confirmar senha"
            required
          />
        </Field>

        <TurnstileWidget key={captchaNonce} onToken={setCaptchaToken} />

        {mensagem && <Alert tone={mensagem.tone}>{mensagem.texto}</Alert>}

        <PillButton
          type="submit"
          block
          disabled={carregando || (CAPTCHA_ATIVO && !captchaToken)}
          icon={<UserPlus size={18} weight="bold" aria-hidden="true" />}
        >
          {carregando ? "Criando conta..." : "Criar conta"}
        </PillButton>
      </form>

      <div className="card-footer">
        <strong>Seus dados:</strong> o perfil do ciclo fica na sua conta. Humor,
        sintomas e lembretes ficam salvos neste aparelho.
      </div>
    </AuthLayout>
  );
}
