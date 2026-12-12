import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Moon, Sun } from "phosphor-react";
import { Brand } from "../components/TopBar";
import {
  Cover,
  IconCircle,
  Marquee,
  PillButton,
  PixelIcon,
  ProgressBar,
  Scallop,
  Sticker,
  Tag,
  Toggle,
} from "../components/ui";
import { SeletorTema } from "../components/SeletorTema";
import { tocarClique } from "../lib/som";
import { usePreferencias } from "../lib/preferencias";
import type { NomeIcone } from "../lib/icones";

interface Recurso {
  titulo: string;
  texto: string;
  icone: NomeIcone;
  tone: "brand" | "lilac" | "lime" | "orange";
}

interface Passo {
  titulo: string;
  texto: string;
  icone: NomeIcone;
  cor: string;
}

const RECURSOS: Recurso[] = [
  {
    titulo: "Previsões",
    texto:
      "Menstruação, janela fértil e ovulação estimadas a partir do seu próprio ciclo.",
    icone: "ciclo",
    tone: "brand",
  },
  {
    titulo: "Calendário",
    texto:
      "Bata o olho no mês e toque em qualquer dia para registrar como você está.",
    icone: "calendario",
    tone: "lilac",
  },
  {
    titulo: "Do seu jeito",
    texto:
      "Quatro cores, modo claro e escuro. A plataforma fica com a sua cara.",
    icone: "starHappy",
    tone: "lime",
  },
  {
    titulo: "No seu aparelho",
    texto:
      "Humor, sintomas e lembretes ficam salvos localmente, sem envio automático.",
    icone: "configuracoes",
    tone: "orange",
  },
];

const PASSOS: Passo[] = [
  {
    titulo: "Crie sua conta",
    texto: "Um e-mail e uma senha. Sem burocracia, sem cartão.",
    icone: "flor",
    cor: "var(--brand)",
  },
  {
    titulo: "Conte sobre seu ciclo",
    texto:
      "Última menstruação, duração do ciclo e do fluxo. Dá para ajustar depois.",
    icone: "calendario",
    cor: "var(--lilac)",
  },
  {
    titulo: "Acompanhe no seu ritmo",
    texto:
      "Previsões no calendário, registro de humor e sintomas, e lembretes.",
    icone: "grafico",
    cor: "var(--lime)",
  },
];

export default function InitPage() {
  const navigate = useNavigate();
  const { tema, setTema, modo, setModo } = usePreferencias();

  function irPara(rota: string) {
    tocarClique();
    window.setTimeout(() => navigate(rota), 160);
  }

  return (
    <main className="min-h-dvh overflow-hidden">
      <div className="mx-auto w-full max-w-[480px] px-5 pt-[calc(18px+env(safe-area-inset-top))] pb-8">
        <div className="flex items-center justify-between gap-3">
          <Brand to="/" />
          <Link
            to="/login"
            className="flex items-center gap-1.5 text-sm font-bold text-[var(--ink)]"
          >
            Entrar
            <ArrowRight size={16} weight="bold" aria-hidden="true" />
          </Link>
        </div>

        <section className="mt-9 animate-rise">
          <Tag tone="dark">seu ciclo, num olhar</Tag>
          <h1 className="h1 mt-3">
            Seu ciclo,
            <br />
            <span className="accent">num olhar</span>.
          </h1>
          <p className="lead mt-4">
            Previsões, calendário e registros do seu corpo — com um visual que
            combina com você. Sem planilha, sem complicação.
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <PillButton
              block
              onClick={() => irPara("/register")}
              icon={<PixelIcon nome="flor" size={16} />}
            >
              Começar agora
            </PillButton>
            <PillButton
              block
              variant="secondary"
              onClick={() => irPara("/login")}
            >
              Já tenho conta
            </PillButton>
          </div>
        </section>

        {/* Prévia do produto */}
        <section className="relative mt-9 animate-rise delay-1" aria-label="Prévia do Pixelin">
          <div className="card card-flush hero-demo">
            <div className="relative">
              <Cover pattern="pattern-stripes" />
              <span className="absolute right-3 top-3">
                <Sticker>exemplo</Sticker>
              </span>
            </div>
            <div className="cycle-hero-body">
              <div className="flex flex-wrap items-center gap-2">
                <Tag tone="lilac" plain>
                  fase folicular
                </Tag>
                <span className="text-xs font-semibold text-[var(--ink-soft)]">
                  ciclo de 28 dias
                </span>
              </div>
              <div className="cycle-number">
                <span className="cycle-number-main">12</span>
                <span className="cycle-number-total">/28</span>
                <span className="ml-1 text-sm font-bold text-[var(--ink-soft)]">
                  º dia
                </span>
              </div>
              <ProgressBar value={43} label="Progresso do ciclo de exemplo" />
              <p className="text-sm font-semibold text-[var(--ink-soft)]">
                43% do caminho • energia voltando
              </p>
            </div>
          </div>
          <span
            className="absolute -left-3 -top-4 hidden h-12 w-12 rotate-[-12deg] rounded-2xl border-2 border-[var(--edge)] bg-[var(--lime)] shadow-[3px_3px_0_var(--edge)] sm:block"
            aria-hidden="true"
          />
          <span
            className="absolute -right-2 bottom-10 hidden h-9 w-9 rounded-full border-2 border-[var(--edge)] bg-[var(--lilac)] shadow-[3px_3px_0_var(--edge)] sm:block"
            aria-hidden="true"
          />
        </section>
      </div>

      <Marquee
        itens={[
          "rosa",
          "amarelo",
          "roxo",
          "azul",
          "do seu jeito",
          "com carinho",
        ]}
      />

      <Scallop cor="var(--paper)" />

      {/* Recursos */}
      <section className="bg-[var(--paper)] px-5 py-10">
        <div className="mx-auto w-full max-w-[480px]">
          <Tag tone="dark">dá uma espiada</Tag>
          <h2 className="h2 mt-3">
            Tudo que você precisa
            <br />
            pra se <span className="accent">entender</span>
          </h2>
          <p className="lead mt-3">
            Uma coisa de cada vez, do jeito que o seu corpo pedir.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RECURSOS.map(({ titulo, texto, icone, tone }) => (
              <div className="feature-card" key={titulo}>
                <IconCircle tone={tone}>
                  <PixelIcon nome={icone} size={22} />
                </IconCircle>
                <div>
                  <p className="feature-title">{titulo}</p>
                  <p className="feature-desc">{texto}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="bg-[var(--paper)] px-5 pb-12">
        <div className="mx-auto w-full max-w-[480px]">
          <div className="card">
            <Tag tone="lime">passo a passo</Tag>
            <h2 className="h2 mt-3">
              Três passos,
              <br />
              <span className="accent">zero planilha</span>
            </h2>

            <div className="timeline mt-6">
              {PASSOS.map(({ titulo, texto, icone, cor }) => (
                <div className="timeline-item" key={titulo}>
                  <span
                    className="timeline-icon"
                    style={{ background: cor }}
                    aria-hidden="true"
                  >
                    <PixelIcon nome={icone} size={22} />
                  </span>
                  <p className="timeline-title">{titulo}</p>
                  <p className="timeline-desc">{texto}</p>
                </div>
              ))}
            </div>

            <div className="card-footer">
              <strong>Como te ajuda:</strong> você bate o olho e já sabe em que
              ponto do ciclo está.
            </div>
          </div>
        </div>
      </section>

      {/* Personalização */}
      <section className="bg-[var(--paper)] px-5 pb-12">
        <div className="mx-auto w-full max-w-[480px]">
          <div className="card">
            <Tag tone="dark">do seu jeitinho</Tag>
            <h2 className="h2 mt-3">
              Personalize
              <br />
              <span className="accent">como quiser</span>
            </h2>
            <p className="lead mt-3">
              Toque numa cor e veja o app inteiro mudar. A escolha fica salva
              neste aparelho.
            </p>

            <div className="mt-5">
              <SeletorTema valor={tema} onChange={setTema} />
            </div>

            <div className="card-inner mt-5">
              <div className="toggle-row">
                <div>
                  <p className="toggle-row-title">Modo escuro</p>
                  <p className="toggle-row-desc">
                    Mais conforto para olhar à noite.
                  </p>
                </div>
                <Toggle
                  checked={modo === "escuro"}
                  onChange={(valor) => setModo(valor ? "escuro" : "claro")}
                  label="Modo escuro"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[var(--ink-soft)]">
              {modo === "escuro" ? (
                <Moon size={16} weight="bold" aria-hidden="true" />
              ) : (
                <Sun size={16} weight="bold" aria-hidden="true" />
              )}
              {modo === "escuro"
                ? "Modo escuro ativo agora."
                : "Modo claro ativo agora."}
            </div>
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="bg-[var(--paper)] px-5 pb-10">
        <div className="mx-auto w-full max-w-[480px]">
          <div className="card relative">
            <span className="absolute right-4 top-4">
              <Sticker>sem mensalidade</Sticker>
            </span>
            <div className="pr-16">
              <Tag tone="lilac">vem com a gente</Tag>
              <h2 className="h2 mt-3">
                Seu corpo não precisa caber numa planilha.
              </h2>
            </div>
            <p className="lead mt-3">
              Crie sua conta e comece a acompanhar o ciclo no seu ritmo.
            </p>
            <PillButton
              block
              className="mt-5"
              onClick={() => irPara("/register")}
              icon={<PixelIcon nome="coracao" size={16} />}
            >
              Criar minha conta
            </PillButton>
            <div className="card-footer">
              <strong>As previsões são estimativas</strong> e não substituem
              orientação médica.
            </div>
          </div>

          <footer className="mt-6 text-center text-xs leading-relaxed text-[var(--ink-soft)]">
            Pixelin · feito com carinho para quem quer se entender melhor.
          </footer>
        </div>
      </section>
    </main>
  );
}
