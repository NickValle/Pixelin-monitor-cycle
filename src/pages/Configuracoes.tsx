import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarCheck,
  Lock,
  Moon,
  SignOut,
  Sparkle,
  Sun,
  Trash,
  User,
} from "phosphor-react";
import { AppShell } from "../components/AppShell";
import { SeletorTema } from "../components/SeletorTema";
import {
  Alert,
  Field,
  IconCircle,
  Modal,
  PageHeader,
  PageLoading,
  PillButton,
  PixelIcon,
  SectionTitle,
  Tag,
  Toggle,
} from "../components/ui";
import { usePerfil } from "../lib/usePerfil";
import { usePreferencias } from "../lib/preferencias";
import { useToast } from "../lib/toast";
import { chaveLocal, removerChave } from "../lib/storage";
import {
  calcularCiclo,
  formatarDataCurta,
  parseDataISO,
} from "../lib/ciclo";
import { supabase } from "../supabase/supabase";
import { tocarClique } from "../lib/som";

export default function Configuracoes() {
  const navigate = useNavigate();
  const { usuario, perfil, carregando } = usePerfil();
  const { tema, setTema, modo, setModo, nome, setNome } = usePreferencias();
  const { mostrar } = useToast();
  const [confirmarLimpeza, setConfirmarLimpeza] = useState(false);

  if (carregando || !usuario || !perfil) {
    return (
      <AppShell>
        <PageLoading />
      </AppShell>
    );
  }

  const dados = calcularCiclo(perfil);
  const usuarioId = usuario.id;
  const rotulosVolume: Record<string, string> = {
    leve: "Leve",
    medio: "Médio",
    intenso: "Intenso",
  };
  const volume = perfil.volume_fluxo
    ? (rotulosVolume[perfil.volume_fluxo] ?? perfil.volume_fluxo)
    : "Não informado";

  async function sair() {
    tocarClique();
    setNome("");
    await supabase.auth.signOut();
    navigate("/login", { replace: true });
  }

  function apagarDadosLocais() {
    removerChave(chaveLocal(usuarioId, "diario"));
    removerChave(chaveLocal(usuarioId, "lembretes"));
    removerChave(chaveLocal(usuarioId, "historico"));
    setConfirmarLimpeza(false);
    mostrar("Dados locais apagados.");
  }

  return (
    <AppShell>
      <PageHeader
        tag="configurações"
        title={
          <>
            Do seu
            <br />
            <span className="accent">jeitinho</span>.
          </>
        }
        description="Ajuste as cores, o modo, seu nome e o que fica salvo neste aparelho."
      />

      <section className="card animate-rise delay-1" aria-labelledby="aparencia-titulo">
        <SectionTitle>
          <span id="aparencia-titulo">Aparência</span>
        </SectionTitle>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          Toque numa cor e veja o app todo mudar.
        </p>

        <div className="mt-4">
          <SeletorTema valor={tema} onChange={setTema} />
        </div>

        <div className="card-inner mt-4">
          <div className="toggle-row">
            <div className="flex items-start gap-3">
              <span className="icon-circle icon-circle-soft" aria-hidden="true">
                {modo === "escuro" ? (
                  <Moon size={19} weight="bold" />
                ) : (
                  <Sun size={19} weight="bold" />
                )}
              </span>
              <div>
                <p className="toggle-row-title">Modo escuro</p>
                <p className="toggle-row-desc">
                  Menos brilho para olhar à noite.
                </p>
              </div>
            </div>
            <Toggle
              checked={modo === "escuro"}
              onChange={(valor) => setModo(valor ? "escuro" : "claro")}
              label="Modo escuro"
            />
          </div>
        </div>

        <div className="mt-4">
          <Field
            label="Seu nome no app"
            optional
            hint="Aparece na saudação da tela inicial. Fica só neste aparelho."
          >
            <input
              className="input"
              type="text"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              placeholder="Como quer aparecer?"
              maxLength={40}
              aria-label="Seu nome no app"
            />
          </Field>
        </div>

        <div className="card-footer">
          <strong>Salvo automaticamente.</strong> Tema, modo e nome ficam neste
          aparelho.
        </div>
      </section>

      <section className="card animate-rise delay-1" aria-labelledby="ciclo-config-titulo">
        <SectionTitle
          action={
            <Tag tone="lilac" plain>
              fase {dados.infoFase.titulo.toLowerCase()}
            </Tag>
          }
        >
          <span id="ciclo-config-titulo">Seu ciclo</span>
        </SectionTitle>

        <div className="mt-2">
          <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-[var(--cream-line)] py-3">
            <span className="text-sm text-[var(--ink-soft)]">
              Duração do ciclo
            </span>
            <strong className="text-sm">{dados.ciclo} dias</strong>
          </div>
          <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-[var(--cream-line)] py-3">
            <span className="text-sm text-[var(--ink-soft)]">
              Duração do fluxo
            </span>
            <strong className="text-sm">{dados.fluxo} dias</strong>
          </div>
          <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-[var(--cream-line)] py-3">
            <span className="text-sm text-[var(--ink-soft)]">
              Volume do fluxo
            </span>
            <strong className="text-sm">{volume}</strong>
          </div>
          {perfil.data_nascimento && (
            <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-[var(--cream-line)] py-3">
              <span className="text-sm text-[var(--ink-soft)]">
                Nascimento
              </span>
              <strong className="text-sm">
                {formatarDataCurta(parseDataISO(perfil.data_nascimento))}
              </strong>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 py-3">
            <span className="text-sm text-[var(--ink-soft)]">
              Última menstruação
            </span>
            <strong className="text-sm">
              {formatarDataCurta(
                parseDataISO(perfil.data_ultima_menstruacao)
              )}
            </strong>
          </div>
        </div>

        <Link
          to="/questions"
          className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--brand-text)]"
        >
          Ajustar meu ciclo
          <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
        </Link>

        <div className="card-footer">
          <strong>Como te ajuda:</strong> mudar aqui não apaga seu histórico de
          registros.
        </div>
      </section>

      <section className="card animate-rise delay-2" aria-labelledby="conta-titulo">
        <SectionTitle>
          <span id="conta-titulo">Conta</span>
        </SectionTitle>

        <div className="mt-3 flex items-start gap-3">
          <IconCircle tone="lilac">
            <User size={20} weight="bold" aria-hidden="true" />
          </IconCircle>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--ink-soft)]">
              E-mail
            </p>
            <p className="mt-0.5 break-all text-sm font-bold">
              {usuario.email ?? "—"}
            </p>
          </div>
        </div>

        <PillButton
          block
          variant="secondary"
          className="mt-4"
          onClick={sair}
          icon={<SignOut size={18} weight="bold" aria-hidden="true" />}
        >
          Sair da conta
        </PillButton>
      </section>

      <section className="card animate-rise delay-2" aria-labelledby="dados-titulo">
        <SectionTitle>
          <span id="dados-titulo">Dados neste aparelho</span>
        </SectionTitle>

        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
          O perfil do ciclo fica na sua conta. Humor, sintomas, lembretes e o
          histórico de ciclos ficam no armazenamento local deste navegador.
        </p>

        <div className="mt-3 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm">
            <Lock size={16} weight="bold" aria-hidden="true" />
            <span>Nada é enviado automaticamente para fora</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Sparkle size={16} weight="fill" aria-hidden="true" />
            <span>Você pode apagar os dados locais quando quiser</span>
          </div>
        </div>

        <button
          type="button"
          className="mt-4 flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--danger-ink)]"
          onClick={() => setConfirmarLimpeza(true)}
        >
          <Trash size={16} weight="bold" aria-hidden="true" />
          Apagar dados locais deste aparelho
        </button>

        <div className="card-footer">
          <strong>Atenção:</strong> apagar os dados locais remove registros,
          lembretes e histórico de ciclos deste navegador. O perfil do ciclo na
          sua conta continua.
        </div>
      </section>

      <section className="section animate-rise delay-3" aria-label="Atalhos de configuração">
        <Link className="link-card" to="/lembretes">
          <IconCircle tone="lime">
            <PixelIcon nome="notificacoes" size={20} />
          </IconCircle>
          <div>
            <p className="link-card-title">Lembretes</p>
            <p className="link-card-desc">Pílula, água e fases do ciclo</p>
          </div>
        </Link>

        <Link className="link-card" to="/parceiro">
          <IconCircle tone="soft">
            <PixelIcon nome="setaDireita" size={20} />
          </IconCircle>
          <div>
            <p className="link-card-title">Modo parceiro</p>
            <p className="link-card-desc">Um resumo para compartilhar</p>
          </div>
        </Link>

        <Link className="link-card" to="/saude">
          <IconCircle tone="brand">
            <PixelIcon nome="coracao" size={20} />
          </IconCircle>
          <div>
            <p className="link-card-title">Saúde</p>
            <p className="link-card-desc">Fases do ciclo e registros recentes</p>
          </div>
        </Link>
      </section>

      <section className="card-inner">
        <div className="flex items-start gap-2">
          <CalendarCheck
            size={18}
            weight="bold"
            aria-hidden="true"
            style={{ flex: "0 0 auto", marginTop: 2 }}
          />
          <p className="text-xs leading-relaxed text-[var(--ink-soft)]">
            Pixelin é um app de apoio ao autoconhecimento. As previsões são
            estimativas e não substituem orientação médica. Feito com carinho
            para quem quer se entender melhor.
          </p>
        </div>
      </section>

      <Alert tone="info" title="Precisa de ajuda?">
        Se algo parecer diferente do seu normal, procure uma pessoa de
        confiança e, se puder, uma profissional de saúde.
      </Alert>

      <Modal
        open={confirmarLimpeza}
        onClose={() => setConfirmarLimpeza(false)}
        title="Apagar dados locais?"
        footer={
          <div className="flex flex-col gap-3">
            <PillButton block onClick={apagarDadosLocais}>
              Sim, apagar
            </PillButton>
            <PillButton
              block
              variant="secondary"
              onClick={() => setConfirmarLimpeza(false)}
            >
              Cancelar
            </PillButton>
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
          Isso remove registros diários, lembretes e histórico de ciclos deste
          aparelho. Tema, modo e nome continuam. Não dá para desfazer.
        </p>
      </Modal>
    </AppShell>
  );
}
