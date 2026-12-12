import { useMemo, useState } from "react";
import { addDays, differenceInCalendarDays } from "date-fns";
import { Chip, PixelIcon, Tag } from "./ui";
import {
  capitalizar,
  diaDaOvulacaoDoPerfil,
  formatarDataCurta,
  hojeZerado,
  parseDataISO,
  type PerfilCiclo,
} from "../lib/ciclo";

type TipoEvento = "menstruacao" | "fertil" | "ovulacao";
type Filtro = "todos" | TipoEvento;
type Modo = "historico" | "previsoes";

interface EventoCiclo {
  data: Date;
  tipo: TipoEvento;
  previsto: boolean;
}

const ROTULOS: Record<TipoEvento, string> = {
  menstruacao: "Início da menstruação",
  fertil: "Início do período fértil",
  ovulacao: "Ovulação",
};

const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: "todos", rotulo: "Todos" },
  { valor: "menstruacao", rotulo: "Menstruação" },
  { valor: "ovulacao", rotulo: "Ovulação" },
  { valor: "fertil", rotulo: "Fértil" },
];

function gerarEventos(perfil: PerfilCiclo, modo: Modo): EventoCiclo[] {
  const ultima = parseDataISO(perfil.data_ultima_menstruacao);
  const ciclo = Math.min(
    60,
    Math.max(14, Math.round(Number(perfil.duracao_ciclo) || 28))
  );
  const diaOvul = diaDaOvulacaoDoPerfil(perfil, ciclo);
  const hoje = hojeZerado();
  const diasDesde = Math.max(0, differenceInCalendarDays(hoje, ultima));
  const ciclosPassados = Math.floor(diasDesde / ciclo);

  const inicioIndice =
    modo === "historico" ? Math.max(0, ciclosPassados - 5) : ciclosPassados;
  const fimIndice =
    modo === "historico" ? ciclosPassados : ciclosPassados + 4;

  const eventos: EventoCiclo[] = [];

  for (let indice = inicioIndice; indice <= fimIndice; indice++) {
    const inicioCiclo = addDays(ultima, indice * ciclo);

    const candidatos: { data: Date; tipo: TipoEvento }[] = [
      { data: inicioCiclo, tipo: "menstruacao" },
      { data: addDays(inicioCiclo, diaOvul - 1 - 5), tipo: "fertil" },
      { data: addDays(inicioCiclo, diaOvul - 1), tipo: "ovulacao" },
    ];

    for (const candidato of candidatos) {
      const previsto = candidato.data > hoje;
      if (modo === "historico" && previsto) continue;
      if (modo === "previsoes" && candidato.data < hoje) continue;
      eventos.push({ ...candidato, previsto });
    }
  }

  eventos.sort((a, b) =>
    modo === "historico"
      ? b.data.getTime() - a.data.getTime()
      : a.data.getTime() - b.data.getTime()
  );

  return eventos;
}

const ICONE_EVENTO: Record<TipoEvento, "menstruacao" | "ovulacao" | "fertil"> =
  {
    menstruacao: "menstruacao",
    ovulacao: "ovulacao",
    fertil: "fertil",
  };

function tomEvento(tipo: TipoEvento): "brand" | "lime" | "lilac" {
  if (tipo === "menstruacao") return "brand";
  if (tipo === "ovulacao") return "lime";
  return "lilac";
}

export function HistoricoCard({ perfil }: { perfil: PerfilCiclo | null }) {
  const [modo, setModo] = useState<Modo>("historico");
  const [filtro, setFiltro] = useState<Filtro>("todos");

  const todosEventos = useMemo(
    () => (perfil ? gerarEventos(perfil, modo) : []),
    [perfil, modo]
  );

  const contagens = useMemo(() => {
    const resultado: Record<TipoEvento, number> = {
      menstruacao: 0,
      fertil: 0,
      ovulacao: 0,
    };
    for (const evento of todosEventos) resultado[evento.tipo]++;
    return resultado;
  }, [todosEventos]);

  const eventos = useMemo(
    () =>
      filtro === "todos"
        ? todosEventos
        : todosEventos.filter((evento) => evento.tipo === filtro),
    [todosEventos, filtro]
  );

  const grupos = useMemo(() => {
    const mapa = new Map<number, EventoCiclo[]>();
    for (const evento of eventos) {
      const ano = evento.data.getFullYear();
      if (!mapa.has(ano)) mapa.set(ano, []);
      mapa.get(ano)!.push(evento);
    }
    return Array.from(mapa.entries()).sort(([a], [b]) =>
      modo === "historico" ? b - a : a - b
    );
  }, [eventos, modo]);

  return (
    <section className="card" aria-labelledby="historico-titulo">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="h4" id="historico-titulo">
          {modo === "historico" ? "Histórico" : "Previsões"}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Chip
            active={modo === "historico"}
            onClick={() => setModo("historico")}
            tone="ink"
            style={{ minHeight: 44, padding: "8px 10px", fontSize: 9 }}
          >
            Histórico
          </Chip>
          <Chip
            active={modo === "previsoes"}
            onClick={() => setModo("previsoes")}
            tone="ink"
            style={{ minHeight: 44, padding: "8px 10px", fontSize: 9 }}
          >
            Previsões
          </Chip>
        </div>
      </div>

      <div className="chip-row mt-3">
        {FILTROS.map(({ valor, rotulo }) => (
          <Chip
            key={valor}
            active={filtro === valor}
            onClick={() => setFiltro(valor)}
            style={{ minHeight: 44, padding: "8px 10px", fontSize: 9 }}
          >
            {rotulo}
            {valor !== "todos" && (
              <span
                style={{
                  opacity: 0.7,
                  fontSize: 8,
                  fontWeight: 700,
                }}
              >
                {contagens[valor]}
              </span>
            )}
          </Chip>
        ))}
      </div>

      {!perfil ? (
        <p className="py-6 text-center text-sm text-[var(--ink-soft)]">
          Sem dados de ciclo por enquanto.
        </p>
      ) : eventos.length === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--ink-soft)]">
          Nenhum evento encontrado para este filtro.
        </p>
      ) : (
        <div className="mt-4 max-h-96 overflow-y-auto pr-1">
          {grupos.map(([ano, lista]) => (
            <div key={ano} className="mb-4 last:mb-0">
              <p className="display mb-2 text-lg">{ano}</p>
              <div>
                {lista.map((evento, indice) => (
                  <div
                    className="flex items-center gap-3 border-b-2 border-dashed border-[var(--cream-line)] py-2.5 last:border-0"
                    key={`${evento.tipo}-${evento.data.toISOString()}-${indice}`}
                  >
                    <span
                      className={`icon-circle icon-circle-${tomEvento(
                        evento.tipo
                      )}`}
                      style={{
                        width: 36,
                        height: 36,
                        minWidth: 36,
                        boxShadow: "2px 2px 0 var(--edge)",
                      }}
                      aria-hidden="true"
                    >
                      <PixelIcon
                        nome={ICONE_EVENTO[evento.tipo]}
                        size={18}
                      />
                    </span>
                    <div className="flex-1">
                      <p className="historico-evento">
                        {ROTULOS[evento.tipo]}
                      </p>
                      <p className="text-xs text-[var(--ink-soft)]">
                        {capitalizar(formatarDataCurta(evento.data))}
                      </p>
                    </div>
                    {evento.previsto && (
                      <Tag tone="lilac" plain>
                        previsto
                      </Tag>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card-footer">
        <strong>Como te ajuda:</strong> histórico é o que já aconteceu;
        previsões são estimativas do que pode vir.
      </div>
    </section>
  );
}
