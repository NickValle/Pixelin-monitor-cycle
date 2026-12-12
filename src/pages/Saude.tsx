import { Link } from "react-router-dom";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowUpRight,
  Drop,
  Heartbeat,
  Moon,
} from "phosphor-react";
import { AppShell } from "../components/AppShell";
import {
  Cover,
  IconCircle,
  PageHeader,
  PageLoading,
  PixelIcon,
  SectionTitle,
  Tag,
} from "../components/ui";
import { usePerfil } from "../lib/usePerfil";
import {
  calcularCiclo,
  capitalizar,
  FASES,
  formatarDataCurta,
  ORDEM_FASES,
  parseDataISO,
  type FaseCiclo,
} from "../lib/ciclo";
import {
  contarSintomas,
  listarRegistros,
  rotuloFluxo,
  rotuloHumor,
} from "../lib/diario";

const ICONE_FASE: Record<
  FaseCiclo,
  "menstruacao" | "ciclo" | "ovulacao"
> = {
  menstrual: "menstruacao",
  folicular: "ciclo",
  ovulatoria: "ovulacao",
  lutea: "ciclo",
};

const CUIDADOS = [
  {
    icone: Drop,
    titulo: "Água por perto",
    descricao: "Beba ao longo do dia, sem esperar a sede apertar.",
    tone: "lilac" as const,
  },
  {
    icone: Moon,
    titulo: "Sono sem culpa",
    descricao: "Cansaço também é informação. Descanse quando der.",
    tone: "soft" as const,
  },
  {
    icone: Heartbeat,
    titulo: "Movimento leve",
    descricao: "Uma caminhada ou alongamento podem ajudar no humor.",
    tone: "lime" as const,
  },
];

export default function Saude() {
  const { usuario, perfil, carregando } = usePerfil();

  if (carregando || !usuario || !perfil) {
    return (
      <AppShell>
        <PageLoading />
      </AppShell>
    );
  }

  const dados = calcularCiclo(perfil);
  const registros = listarRegistros(usuario.id);
  const recentes = registros.slice(0, 5);
  const sintomasFrequentes = contarSintomas(usuario.id).slice(0, 3);

  return (
    <AppShell>
      <PageHeader
        tag="saúde"
        title={
          <>
            Seu corpo,
            <br />
            <span className="accent">no seu ritmo</span>.
          </>
        }
        description="Entenda cada fase sem cobrança. O Pixelin só ajuda a enxergar padrões."
      />

      {/* Fase atual */}
      <section className="card card-flush animate-rise delay-1" aria-label="Sua fase atual">
        <div className="relative">
          <Cover pattern={dados.infoFase.pattern} />
          <span className="absolute right-3 top-3">
            <Tag tone="lime">fase atual</Tag>
          </span>
        </div>
        <div className="card-body">
          <div className="flex flex-wrap items-center gap-2">
            <Tag tone="lilac" plain>
              dia {dados.diaCiclo} de {dados.ciclo}
            </Tag>
            <span className="text-xs font-semibold text-[var(--ink-soft)]">
              {dados.progressoCiclo}% do ciclo
            </span>
          </div>
          <h2 className="h3 mt-3 flex items-center gap-2">
            <PixelIcon nome={ICONE_FASE[dados.fase]} size={14} adaptavel />
            Fase <span className="accent">{dados.infoFase.titulo}</span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
            {dados.infoFase.descricao}
          </p>
          <div className="card-footer">
            <strong>Como te ajuda:</strong> {dados.infoFase.dica}
          </div>
        </div>
      </section>

      {/* Galeria de fases */}
      <section className="section animate-rise delay-2">
        <SectionTitle
          action={
            <span className="text-xs font-semibold text-[var(--ink-soft)]">
              seu ciclo inteiro
            </span>
          }
        >
          As quatro fases
        </SectionTitle>

        <div className="grid grid-cols-2 gap-3">
          {ORDEM_FASES.map((fase) => {
            const info = FASES[fase];
            const ativa = dados.fase === fase;
            return (
              <article
                className={`phase-card ${ativa ? "is-active" : ""}`}
                key={fase}
                aria-current={ativa ? "step" : undefined}
              >
                <div className="relative">
                  <Cover pattern={info.pattern} className="cover-short" />
                  {ativa && (
                    <span className="absolute right-2 top-2">
                      <Tag tone="dark" plain>
                        agora
                      </Tag>
                    </span>
                  )}
                </div>
                <div className="phase-card-body">
                  <h3 className="phase-card-title flex items-center gap-1.5">
                    <PixelIcon
                      nome={ICONE_FASE[fase]}
                      size={12}
                      adaptavel
                    />
                    {info.titulo}
                  </h3>
                  <p className="phase-card-desc">{info.descricao}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Cuidados */}
      <section className="card animate-rise delay-2" aria-labelledby="cuidados-titulo">
        <SectionTitle>
          <span id="cuidados-titulo">Cuidados de hoje</span>
        </SectionTitle>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          Coisas simples, sem promessa milagrosa.
        </p>

        <div className="mt-2">
          {CUIDADOS.map(({ icone: Icone, titulo, descricao, tone }) => (
            <div className="tip-row" key={titulo}>
              <IconCircle tone={tone}>
                <Icone size={20} weight="bold" aria-hidden="true" />
              </IconCircle>
              <div>
                <p className="tip-title">{titulo}</p>
                <p className="tip-desc">{descricao}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="card-footer">
          <strong>Como te ajuda:</strong> pequenos cuidados contam, mesmo nos
          dias em que só dá para respirar.
        </div>
      </section>

      {/* Registros recentes */}
      <section className="card animate-rise delay-3" aria-labelledby="recentes-titulo">
        <SectionTitle
          action={
            <Link
              to="/registro"
              className="inline-flex min-h-11 items-center gap-1 text-xs font-bold text-[var(--brand-text)]"
            >
              novo
              <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
            </Link>
          }
        >
          <span id="recentes-titulo">Últimos registros</span>
        </SectionTitle>

        {recentes.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-3 py-4 text-center">
            <IconCircle tone="lilac">
              <PixelIcon nome="starHappy" size={20} />
            </IconCircle>
            <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
              Ainda não tem registros. Um toque por dia já começa a mostrar seus
              padrões.
            </p>
            <Link
              to="/registro"
              className="btn btn-secondary btn-sm"
              style={{ textDecoration: "none" }}
            >
              Fazer primeiro registro
            </Link>
          </div>
        ) : (
          <div className="mt-2">
            {recentes.map(({ data, registro }) => {
              const partes = [
                rotuloHumor(registro.humor),
                rotuloFluxo(registro.fluxo)
                  ? `fluxo ${rotuloFluxo(registro.fluxo)?.toLowerCase()}`
                  : null,
              ].filter(Boolean);
              const sintomas = registro.sintomas ?? [];

              return (
                <div
                  className="flex items-start justify-between gap-3 border-b-2 border-dashed border-[var(--cream-line)] py-3 last:border-0"
                  key={data}
                >
                  <div>
                    <p className="text-sm font-bold">
                      {capitalizar(
                        format(parseDataISO(data), "EEEE, d 'de' MMM", {
                          locale: ptBR,
                        })
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--ink-soft)]">
                      {partes.length > 0
                        ? partes.join(" • ")
                        : "sem humor ou fluxo anotado"}
                    </p>
                    {sintomas.length > 0 && (
                      <p className="mt-1 text-xs font-semibold text-[var(--ink-soft)]">
                        {sintomas.slice(0, 2).join(" • ")}
                        {sintomas.length > 2
                          ? ` +${sintomas.length - 2}`
                          : ""}
                      </p>
                    )}
                  </div>
                  <Tag tone="lilac" plain>
                    {formatarDataCurta(parseDataISO(data))}
                  </Tag>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Sintomas frequentes */}
      <section className="card animate-rise delay-3" aria-labelledby="sintomas-titulo">
        <SectionTitle>
          <span id="sintomas-titulo">Sintomas que mais aparecem</span>
        </SectionTitle>

        {sintomasFrequentes.length === 0 ? (
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            Sem dados suficientes ainda. Registre alguns dias para descobrir
            seus padrões.
          </p>
        ) : (
          <>
            <div className="mt-3 flex flex-col gap-2">
              {sintomasFrequentes.map(({ sintoma, total }) => (
                <div
                  className="flex items-center justify-between gap-3 rounded-2xl border-[1.5px] border-[var(--cream-line)] bg-[var(--cream-2)] px-4 py-3"
                  key={sintoma}
                >
                  <span className="text-sm font-semibold">{sintoma}</span>
                  <span className="text-sm font-bold text-[var(--brand-text)]">
                    {total}x
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-[var(--ink-soft)]">
              Em {registros.length}{" "}
              {registros.length === 1 ? "registro" : "registros"} neste
              aparelho.
            </p>
          </>
        )}

        <div className="card-footer">
          <strong>Como te ajuda:</strong> padrões ficam mais claros quando você
          registra sem pressa.
        </div>
      </section>

      {/* Lembretes */}
      <section className="card animate-rise delay-3" aria-labelledby="lembretes-saude">
        <div className="flex items-start gap-3">
          <IconCircle tone="brand">
            <PixelIcon nome="notificacoes" size={20} />
          </IconCircle>
          <div className="flex-1">
            <h2 className="h4" id="lembretes-saude">
              Quer ajuda para lembrar?
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-soft)]">
              Água, pílula, menstruação e fases: escolha o que faz sentido e
              deixe salvo.
            </p>
            <Link
              to="/lembretes"
              className="btn btn-secondary btn-sm mt-3"
              style={{ textDecoration: "none" }}
            >
              Abrir lembretes
            </Link>
          </div>
        </div>
      </section>

      <section className="card-inner">
        <p className="text-xs leading-relaxed text-[var(--ink-soft)]">
          O Pixelin não diagnostica nem substitui acompanhamento profissional.
          Se algo parecer diferente do seu normal, procure uma pessoa de
          confiança e, se puder, uma profissional de saúde.
        </p>
      </section>
    </AppShell>
  );
}
