/* Histórico de menstruações registradas no aparelho.
   Usado para médias e regularidade em Insights. */

import { differenceInCalendarDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { parseDataISO } from "./ciclo";
import { chaveLocal, lerJson, salvarJson } from "./storage";

export interface EntradaCiclo {
  inicio: string;
  fim: string | null;
  duracaoCiclo?: number | null;
  registradoEm: string;
}

interface IntervaloCiclo {
  valor: number;
  rotulo: string;
}

export function lerHistorico(usuarioId: string | null | undefined): EntradaCiclo[] {
  return lerJson<EntradaCiclo[]>(chaveLocal(usuarioId, "historico"), []).sort(
    (a, b) => b.inicio.localeCompare(a.inicio)
  );
}

export function registrarCiclo(
  usuarioId: string | null | undefined,
  entrada: EntradaCiclo
): EntradaCiclo[] {
  const historico = lerHistorico(usuarioId);
  const semDuplicata = historico.filter((item) => item.inicio !== entrada.inicio);
  const atualizado = [entrada, ...semDuplicata].sort((a, b) =>
    b.inicio.localeCompare(a.inicio)
  );
  salvarJson(chaveLocal(usuarioId, "historico"), atualizado);
  return atualizado;
}

export function intervalosDoHistorico(
  historico: EntradaCiclo[]
): IntervaloCiclo[] {
  const ordenado = [...historico].sort((a, b) =>
    a.inicio.localeCompare(b.inicio)
  );

  const intervalos: IntervaloCiclo[] = [];
  for (let i = 1; i < ordenado.length; i++) {
    const atual = parseDataISO(ordenado[i].inicio);
    const anterior = parseDataISO(ordenado[i - 1].inicio);
    const valor = differenceInCalendarDays(atual, anterior);
    if (valor >= 10 && valor <= 90) {
      intervalos.push({
        valor,
        rotulo: format(atual, "MMM", { locale: ptBR }).replace(".", ""),
      });
    }
  }

  return intervalos.slice(-6);
}

export function mediasDoHistorico(historico: EntradaCiclo[]): {
  cicloMedio: number | null;
  fluxoMedio: number | null;
} {
  const intervalos = intervalosDoHistorico(historico).map((i) => i.valor);
  const duracaoFluxo = historico
    .filter((item) => item.fim)
    .map((item) =>
      differenceInCalendarDays(parseDataISO(item.fim as string), parseDataISO(item.inicio)) + 1
    )
    .filter((valor) => valor >= 1 && valor <= 14);

  const media = (valores: number[]): number | null =>
    valores.length === 0
      ? null
      : Math.round(valores.reduce((soma, v) => soma + v, 0) / valores.length);

  return {
    cicloMedio: media(intervalos),
    fluxoMedio: media(duracaoFluxo),
  };
}
