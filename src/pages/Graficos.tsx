import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowUpRight,
} from "phosphor-react";
import { AppShell } from "../components/AppShell";
import { HistoricoCard } from "../components/HistoricoCard";
import {
  IconCircle,
  PageHeader,
  PageLoading,
  PixelIcon,
  SectionTitle,
  StatBar,
  Tag,
} from "../components/ui";
import { usePerfil } from "../lib/usePerfil";
import {
  calcularCiclo,
  parseDataISO,
} from "../lib/ciclo";
import {
  intervalosDoHistorico,
  lerHistorico,
  mediasDoHistorico,
  type EntradaCiclo,
} from "../lib/historico";

export default function Graficos() {
  const { usuario, perfil, carregando } = usePerfil();

  if (carregando || !usuario || !perfil) {
    return (
      <AppShell>
        <PageLoading />
      </AppShell>
    );
  }

  const dados = calcularCiclo(perfil);
  const historicoLocal = lerHistorico(usuario.id);
  const historico: EntradaCiclo[] =
    historicoLocal.length > 0
      ? historicoLocal
      : [
          {
            inicio: perfil.data_ultima_menstruacao,
            fim: null,
            duracaoCiclo: perfil.duracao_ciclo,
            registradoEm: perfil.updated_at ?? new Date().toISOString(),
          },
        ];
  const intervalos = intervalosDoHistorico(historico);
  const medias = mediasDoHistorico(historico);
  const temComparacao = intervalos.length > 0;
  const serie = temComparacao
    ? intervalos
    : [{ valor: dados.ciclo, rotulo: "atual" }];

  const variacao =
    intervalos.length >= 3
      ? Math.max(...intervalos.map((item) => item.valor)) -
        Math.min(...intervalos.map((item) => item.valor))
      : null;

  const classificacao =
    variacao === null
      ? null
      : variacao <= 4
        ? { rotulo: "bem estável", tone: "lime" as const }
        : variacao <= 8
          ? { rotulo: "com variação", tone: "lilac" as const }
          : { rotulo: "bastante variação", tone: "light" as const };

  return (
    <AppShell>
      <PageHeader
        tag="insights"
        title={
          <>
            Seu histórico,
            <br />
            <span className="accent">em barras</span>.
          </>
        }
        description="Médias e padrões dos seus registros. Sem cobrança: é só um retrato do que você anotou."
      />

      <section className="metric-grid animate-rise delay-1" aria-label="Resumo dos seus ciclos">
        <div className="metric metric-brand">
          <span className="metric-label">Ciclos registrados</span>
          <span className="metric-value">{historico.length}</span>
        </div>
        <div className="metric metric-soft">
          <span className="metric-label">Ciclo médio</span>
          <span className="metric-value">
            {medias.cicloMedio ?? dados.ciclo}
            <small> dias</small>
          </span>
        </div>
        <div className="metric metric-lilac">
          <span className="metric-label">Fluxo médio</span>
          <span className="metric-value">
            {medias.fluxoMedio ?? dados.fluxo}
            <small> dias</small>
          </span>
        </div>
        <div className="metric metric-lime">
          <span className="metric-label">Última menstruação</span>
          <span className="metric-value">
            {format(parseDataISO(perfil.data_ultima_menstruacao), "dd/MM")}
          </span>
        </div>
      </section>

      <p className="px-1 text-xs leading-relaxed text-[var(--ink-soft)]">
        {medias.cicloMedio === null
          ? "As médias usam a duração configurada no seu perfil até você registrar mais ciclos."
          : "As médias usam os inícios de menstruação registrados neste aparelho."}
      </p>

      <section className="card animate-rise delay-2" aria-labelledby="barras-titulo">
        <SectionTitle
          action={
            <span className="text-xs font-semibold text-[var(--ink-soft)]">
              últimos 6
            </span>
          }
        >
          <span id="barras-titulo">Duração dos ciclos</span>
        </SectionTitle>

        <div className="mt-4 flex flex-col gap-1">
          {serie.map((item, indice) => (
            <StatBar
              key={`${item.rotulo}-${indice}`}
              label={item.rotulo}
              percent={(item.valor / 60) * 100}
              valor={`${item.valor}d`}
              active={indice === serie.length - 1}
            />
          ))}
        </div>

        {!temComparacao && (
          <p className="mt-3 text-xs leading-relaxed text-[var(--ink-soft)]">
            Ainda não há dois inícios registrados para comparar. A barra mostra
            a duração configurada no seu perfil.
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Tag tone="lime" plain>
            {dados.ciclo} dias configurados
          </Tag>
          <Tag tone="lilac" plain>
            {historico.length}{" "}
            {historico.length === 1 ? "registro" : "registros"}
          </Tag>
        </div>

        <div className="card-footer">
          <strong>Como te ajuda:</strong> as barras comparam o tempo entre um
          início de menstruação e o próximo.
        </div>
      </section>

      <section className="card animate-rise delay-2" aria-labelledby="regularidade-titulo">
        <SectionTitle>
          <span id="regularidade-titulo">Regularidade dos registros</span>
        </SectionTitle>

        {classificacao ? (
          <>
            <div className="mt-3 flex items-center gap-3">
              <Tag tone={classificacao.tone} plain>
                {classificacao.rotulo}
              </Tag>
              <span className="text-sm text-[var(--ink-soft)]">
                variação de {variacao} dias entre os ciclos
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
              Estabilidade não é regra de saúde — é só um retrato dos seus
              registros. O importante é você se conhecer.
            </p>
          </>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            Registre pelo menos três inícios de menstruação para calcular a
            variação entre os ciclos. Por enquanto, o Pixelin usa as previsões
            do seu perfil.
          </p>
        )}

        <div className="card-footer">
          <strong>Como te ajuda:</strong> a regularidade é calculada pela
          diferença entre os ciclos que você registrou.
        </div>
      </section>

      <HistoricoCard perfil={perfil} />

      <section className="card animate-rise delay-3" aria-labelledby="proximo-passo">
        <div className="flex flex-col gap-3 min-[380px]:flex-row min-[380px]:items-start">
          <IconCircle tone="brand">
            <PixelIcon nome="grafico" size={20} />
          </IconCircle>
          <div className="flex-1">
            <h2 className="h4" id="proximo-passo">
              Quer mais precisão?
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-soft)]">
              Cada menstruação registrada ajuda o Pixelin a entender melhor o
              seu ritmo.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                to="/calendar?mode=register"
                className="btn btn-secondary btn-sm"
                style={{ textDecoration: "none" }}
              >
                <PixelIcon nome="calendario" size={16} adaptavel />
                Registrar menstruação
              </Link>
              <Link
                to="/registro"
                className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-bold text-[var(--brand-text)]"
              >
                Registrar hoje
                <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="card-inner">
        <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--ink-soft)]">
          <PixelIcon nome="starHappy" size={14} adaptavel />
          O histórico de ciclos deste aparelho é usado só para as médias e o
          gráfico. Você pode registrar um novo ciclo no calendário quando
          quiser.
        </p>
      </section>

      <p className="px-1 text-center text-xs leading-relaxed text-[var(--ink-soft)]">
        As previsões são estimativas e não substituem orientação médica.
      </p>
    </AppShell>
  );
}
