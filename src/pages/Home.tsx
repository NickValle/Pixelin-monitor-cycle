import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CheckCircle,
} from "phosphor-react";
import { AppShell } from "../components/AppShell";
import {
  Alert,
  Cover,
  IconCircle,
  PageLoading,
  PillButton,
  PixelIcon,
  ProgressBar,
  SectionTitle,
  Sticker,
  Tag,
} from "../components/ui";
import { SeletorHumor } from "../components/SeletorHumor";
import { usePerfil } from "../lib/usePerfil";
import { usePreferencias } from "../lib/preferencias";
import { useToast } from "../lib/toast";
import {
  calcularCiclo,
  capitalizar,
  formatarDataLonga,
  formatarISO,
  textoDias,
} from "../lib/ciclo";
import {
  lerDiario,
  rotuloHumor,
  salvarRegistro,
  type HumorId,
} from "../lib/diario";

export default function Home() {
  const navigate = useNavigate();
  const { usuario, perfil, carregando } = usePerfil();
  const { nome } = usePreferencias();
  const { mostrar } = useToast();
  const [humorEscolhido, setHumorEscolhido] = useState<HumorId | null>(null);

  if (carregando || !usuario || !perfil) {
    return (
      <AppShell>
        <PageLoading />
      </AppShell>
    );
  }

  const dados = calcularCiclo(perfil);
  const hojeISO = formatarISO(new Date());
  const registroHoje = lerDiario(usuario.id)[hojeISO];
  const humorAtual = humorEscolhido ?? registroHoje?.humor;
  const primeiroNome = nome.trim().split(/\s+/)[0];
  const saudacao = primeiroNome ? `Oi, ${primeiroNome}!` : "Oi! Que bom te ver.";
  const dataHoje = capitalizar(formatarDataLonga(new Date()));

  function escolherHumor(humor: HumorId) {
    if (!usuario) return;
    const diario = lerDiario(usuario.id);
    const registro = diario[hojeISO] ?? {
      sintomas: [],
      atualizadoEm: new Date().toISOString(),
    };
    salvarRegistro(usuario.id, hojeISO, {
      ...registro,
      humor,
      atualizadoEm: new Date().toISOString(),
    });
    setHumorEscolhido(humor);
    mostrar(`Humor salvo: ${rotuloHumor(humor)}.`);
  }

  const selo = dados.emAtraso
    ? `${dados.diasEmAtraso}d de atraso`
    : dados.menstruandoAgora
      ? "menstruando"
      : dados.emPeriodoFertil
        ? "janela fértil"
        : dados.diasParaProxima === 0
          ? "é hoje"
          : `faltam ${dados.diasParaProxima}d`;

  const valorProxima = dados.emAtraso
    ? `${dados.diasEmAtraso}d`
    : dados.diasParaProxima <= 0
      ? "hoje"
      : `${dados.diasParaProxima}d`;

  let alerta: ReactNode = null;
  if (dados.emAtraso) {
    alerta = (
      <Alert
        tone="danger"
        title={`Sua menstruação está ${dados.diasEmAtraso} ${
          dados.diasEmAtraso === 1 ? "dia" : "dias"
        } atrasada.`}
      >
        Isso pode acontecer. Se o atraso continuar, vale conversar com uma
        profissional de saúde.
      </Alert>
    );
  } else if (dados.menstruandoAgora) {
    alerta = (
      <Alert tone="info" title="Você está menstruando.">
        Vá no seu ritmo. Registrar o fluxo e os sintomas ajuda a entender seu
        padrão.
      </Alert>
    );
  } else if (dados.emPeriodoFertil) {
    alerta = (
      <Alert tone="info" title="Você está na janela fértil.">
        As previsões são estimativas. Converse com sua parceria sobre o que faz
        sentido para vocês.
      </Alert>
    );
  } else if (dados.diasParaProxima === 1) {
    alerta = (
      <Alert tone="warn" title="Sua menstruação deve chegar amanhã.">
        Deixe o que você precisa por perto e registre quando começar.
      </Alert>
    );
  }

  return (
    <AppShell>
      <header className="animate-rise">
        <Tag tone="dark">{dataHoje}</Tag>
        <h1 className="h1 mt-3">{saudacao}</h1>
      </header>

      <section className="card card-flush animate-rise delay-1" aria-label="Resumo do ciclo">
        <div className="relative">
          <Cover pattern={dados.infoFase.pattern} />
          <span className="absolute right-3 top-3">
            <Sticker>{selo}</Sticker>
          </span>
        </div>

        <div className="cycle-hero-body">
          <div className="flex flex-wrap items-center gap-2">
            <Tag tone="lilac" plain>
              fase {dados.infoFase.titulo.toLowerCase()}
            </Tag>
            <span className="text-xs font-semibold text-[var(--ink-soft)]">
              ciclo de {dados.ciclo} dias
            </span>
          </div>

          <div className="cycle-number">
            <span className="cycle-number-main cycle-number-accent">
              {dados.diaCiclo}
            </span>
            <span className="cycle-number-total">/{dados.ciclo}</span>
            <span className="ml-1 text-sm font-bold text-[var(--ink-soft)]">
              º dia
            </span>
          </div>

          <div>
            <h2 className="h3">
              Fase <span className="accent">{dados.infoFase.titulo}</span>
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-soft)]">
              {dados.infoFase.descricao}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <ProgressBar
              value={dados.progressoCiclo}
              label={`Progresso do ciclo: dia ${dados.diaCiclo} de ${dados.ciclo}`}
            />
            <p className="text-sm font-semibold text-[var(--ink-soft)]">
              {dados.progressoCiclo}% do caminho • próxima menstruação{" "}
              {dados.emAtraso
                ? `está atrasada há ${dados.diasEmAtraso}d`
                : textoDias(dados.diasParaProxima)}
            </p>
          </div>

          <PillButton
            block
            onClick={() => navigate("/registro")}
            icon={<PixelIcon nome="adicionar" size={16} />}
          >
            Registrar hoje
          </PillButton>

          <div className="card-footer">
            <strong>Como te ajuda:</strong> {dados.infoFase.dica}
          </div>
        </div>
      </section>

      <section className="metric-grid animate-rise delay-2" aria-label="Previsões do ciclo">
        <div className="metric metric-soft">
          <span className="metric-label">Período fértil</span>
          <span className="metric-value">
            {dados.emPeriodoFertil ? "agora" : `${dados.diasAteFertil}d`}
          </span>
          <PixelIcon nome="fertil" size={24} className="metric-icon" />
        </div>
        <div className="metric metric-lilac">
          <span className="metric-label">Ovulação</span>
          <span className="metric-value">
            {dados.diasAteOvulacao === 0 ? "hoje" : `${dados.diasAteOvulacao}d`}
          </span>
          <PixelIcon nome="ovulacao" size={24} className="metric-icon" />
        </div>
        <div className="metric metric-brand">
          <span className="metric-label">
            {dados.emAtraso ? "Atrasada" : "Menstruação"}
          </span>
          <span className="metric-value">{valorProxima}</span>
          <PixelIcon nome="menstruacao" size={24} className="metric-icon" />
        </div>
        <div className="metric metric-lime">
          <span className="metric-label">Ciclo</span>
          <span className="metric-value">
            {dados.ciclo}
            <small> dias</small>
          </span>
          <PixelIcon nome="ciclo" size={24} className="metric-icon" />
        </div>
      </section>

      {alerta}

      <section className="card animate-rise delay-2" aria-labelledby="humor-titulo">
        <SectionTitle
          action={
            humorAtual ? (
              <CheckCircle
                size={22}
                weight="fill"
                color="var(--success)"
                aria-label="Humor de hoje já registrado"
              />
            ) : undefined
          }
        >
          <span id="humor-titulo" className="flex items-center gap-2">
            <PixelIcon nome="starHappy" size={20} adaptavel />
            Como você está hoje?
          </span>
        </SectionTitle>
        <p className="lead mt-1.5" style={{ fontSize: 14 }}>
          Um toque já ajuda a enxergar seus padrões.
        </p>

        <div className="mt-4">
          <SeletorHumor
            valor={humorAtual}
            onChange={escolherHumor}
            limite={6}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          {humorAtual ? (
            <span className="text-sm font-semibold text-[var(--success-ink)]">
              Salvo: {rotuloHumor(humorAtual)}
            </span>
          ) : (
            <span className="text-sm font-semibold text-[var(--ink-soft)]">
              Toque no que mais combina.
            </span>
          )}
          <Link
            to="/registro"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--brand-text)] underline decoration-2 underline-offset-4"
          >
            Registro completo
            <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
          </Link>
        </div>

        <div className="card-footer">
          <strong>Como te ajuda:</strong> com o tempo, você vê como humor e
          ciclo se conversam.
        </div>
      </section>

      <section className="section animate-rise delay-3" aria-label="Atalhos">
        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
          <Link className="link-card" to="/lembretes">
            <IconCircle tone="lime">
              <PixelIcon nome="notificacoes" size={20} />
            </IconCircle>
            <div>
              <p className="link-card-title">Lembretes</p>
              <p className="link-card-desc">Pílula, água e ciclo</p>
            </div>
          </Link>

          <Link className="link-card" to="/graficos">
            <IconCircle tone="lilac">
              <PixelIcon nome="grafico" size={20} />
            </IconCircle>
            <div>
              <p className="link-card-title">Insights</p>
              <p className="link-card-desc">Médias e histórico</p>
            </div>
          </Link>

          <Link className="link-card" to="/parceiro">
            <IconCircle tone="soft">
              <PixelIcon nome="setaDireita" size={20} />
            </IconCircle>
            <div>
              <p className="link-card-title">Parceiro</p>
              <p className="link-card-desc">Resumo pra compartilhar</p>
            </div>
          </Link>

          <Link className="link-card" to="/saude">
            <IconCircle tone="brand">
              <PixelIcon nome="starHappy" size={20} />
            </IconCircle>
            <div>
              <p className="link-card-title">Fases</p>
              <p className="link-card-desc">O que cada fase pede</p>
            </div>
          </Link>
        </div>
      </section>

      <p className="px-1 text-center text-xs leading-relaxed text-[var(--ink-soft)]">
        As previsões são estimativas e não substituem orientação médica.
      </p>
    </AppShell>
  );
}
