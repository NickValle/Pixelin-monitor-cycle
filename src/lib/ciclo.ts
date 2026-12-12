import { addDays, differenceInCalendarDays, format, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";

/* ==========================================================================
   Matemática do ciclo compartilhada.
   Qualquer ajuste nas previsões deve acontecer SÓ aqui.
   ========================================================================== */

export interface PerfilCiclo {
  data_ultima_menstruacao: string;
  duracao_ciclo: number | null;
  duracao_fluxo: number | null;
  data_nascimento?: string | null;
  volume_fluxo?: string | null;
  data_ovulacao?: string | null;
  updated_at?: string | null;
}

export type FaseCiclo = "menstrual" | "folicular" | "ovulatoria" | "lutea";

export interface InfoFase {
  titulo: string;
  descricao: string;
  dica: string;
  pattern: string;
}

export const FASES: Record<FaseCiclo, InfoFase> = {
  menstrual: {
    titulo: "Menstrual",
    descricao:
      "Dias de desacelerar. Seu corpo está trabalhando e vale mais descanso, calor e gentileza com você.",
    dica: "Anote como o fluxo está e permita-se ir mais devagar.",
    pattern: "pattern-stripes",
  },
  folicular: {
    titulo: "Folicular",
    descricao:
      "A energia tende a voltar. É um bom momento para retomar ideias, movimento leve e planos.",
    dica: "Aproveite para marcar aquilo que você vem adiando.",
    pattern: "pattern-dots",
  },
  ovulatoria: {
    titulo: "Ovulatória",
    descricao:
      "Janela fértil do ciclo. O corpo costuma estar no pico de energia — siga o seu ritmo.",
    dica: "Se estiver tentando engravidar, as previsões ajudam, mas não são garantia.",
    pattern: "pattern-flowers",
  },
  lutea: {
    titulo: "Lútea",
    descricao:
      "Fase de desaceleração e autoconhecimento. Sono, fome e humor podem mudar sem aviso.",
    dica: "Registre o que sentir para entender seus padrões com o tempo.",
    pattern: "pattern-stars",
  },
};

export const ORDEM_FASES: FaseCiclo[] = [
  "menstrual",
  "folicular",
  "ovulatoria",
  "lutea",
];

export interface DadosCiclo {
  ciclo: number;
  fluxo: number;
  diaCiclo: number;
  menstruandoAgora: boolean;
  emAtraso: boolean;
  diasEmAtraso: number;
  diasParaProxima: number;
  proximaMenstruacao: Date;
  emPeriodoFertil: boolean;
  diasAteFertil: number;
  diasAteOvulacao: number;
  inicioFertilAtual: Date;
  fimFertilAtual: Date;
  inicioProximoFertil: Date;
  fimProximoFertil: Date;
  fase: FaseCiclo;
  infoFase: InfoFase;
  progressoCiclo: number;
}

export interface StatusDia {
  diaCiclo: number | null;
  fase: FaseCiclo | null;
  isMest: boolean;
  isFertil: boolean;
  isOvulacao: boolean;
  previsto: boolean;
}

export function parseDataISO(valor: string): Date {
  const [ano, mes, dia] = valor.split("-").map(Number);
  return new Date(ano, (mes ?? 1) - 1, dia ?? 1);
}

export function formatarISO(data: Date): string {
  return format(data, "yyyy-MM-dd");
}

export function hojeZerado(): Date {
  return startOfDay(new Date());
}

function normalizarCiclo(valor: number | null | undefined): number {
  return Math.min(60, Math.max(14, Math.round(Number(valor) || 28)));
}

function normalizarFluxo(valor: number | null | undefined): number {
  return Math.min(14, Math.max(1, Math.round(Number(valor) || 5)));
}
export function diaDaOvulacao(ciclo: number): number {
  return Math.max(1, ciclo - 14);
}

/**
 * Dia da ovulação efetivo. Usa a data manual salva no perfil quando ela
 * representa um dia válido do ciclo; datas automáticas antigas (gravadas um
 * dia depois da fórmula) continuam usando a fórmula para não mudar previsões.
 */
export function diaDaOvulacaoDoPerfil(
  perfil: PerfilCiclo,
  ciclo: number = normalizarCiclo(perfil.duracao_ciclo)
): number {
  const padrao = diaDaOvulacao(ciclo);

  if (!perfil.data_ovulacao) return padrao;

  const ultima = parseDataISO(perfil.data_ultima_menstruacao);
  const dataOvulacao = parseDataISO(perfil.data_ovulacao);

  if (Number.isNaN(dataOvulacao.getTime())) return padrao;

  const dia = differenceInCalendarDays(dataOvulacao, ultima) + 1;

  if (dia < 1 || dia > ciclo) return padrao;

  if (dia === padrao + 1) return padrao;

  return dia;
}

export function calcularCiclo(
  perfil: PerfilCiclo,
  referencia: Date = new Date()
): DadosCiclo {
  const hoje = startOfDay(referencia);
  const ultima = parseDataISO(perfil.data_ultima_menstruacao);
  const ciclo = normalizarCiclo(perfil.duracao_ciclo);
  const fluxo = normalizarFluxo(perfil.duracao_fluxo);
  const diaOvul = diaDaOvulacaoDoPerfil(perfil, ciclo);

  const diasDesde = Math.max(0, differenceInCalendarDays(hoje, ultima));
  const ciclosCompletos = Math.floor(diasDesde / ciclo);
  const diaCiclo = (diasDesde % ciclo) + 1;

  const inicioCiclo = addDays(ultima, ciclosCompletos * ciclo);
  const proximaMenstruacao = addDays(ultima, (ciclosCompletos + 1) * ciclo);
  const diasParaProxima = differenceInCalendarDays(proximaMenstruacao, hoje);

  const menstruandoAgora = diaCiclo <= fluxo;
  const emAtraso = ciclosCompletos > 0 && !menstruandoAgora;
  const diasEmAtraso = emAtraso ? diaCiclo - 1 : 0;

  const ovulacaoAtual = addDays(inicioCiclo, diaOvul - 1);
  const inicioFertilAtual = addDays(ovulacaoAtual, -5);
  const fimFertilAtual = addDays(ovulacaoAtual, 1);
  const emPeriodoFertil =
    hoje >= inicioFertilAtual && hoje <= fimFertilAtual;

  const dataOvulacao =
    hoje <= ovulacaoAtual ? ovulacaoAtual : addDays(ovulacaoAtual, ciclo);
  const diasAteOvulacao = Math.max(
    0,
    differenceInCalendarDays(dataOvulacao, hoje)
  );

  const inicioProximoFertil = addDays(dataOvulacao, -5);
  const fimProximoFertil = addDays(dataOvulacao, 1);
  const diasAteFertil = emPeriodoFertil
    ? 0
    : Math.max(0, differenceInCalendarDays(inicioProximoFertil, hoje));

  let fase: FaseCiclo;
  if (menstruandoAgora) {
    fase = "menstrual";
  } else if (emPeriodoFertil) {
    fase = "ovulatoria";
  } else if (hoje < inicioFertilAtual) {
    fase = "folicular";
  } else {
    fase = "lutea";
  }

  const progressoCiclo = Math.min(
    100,
    Math.max(1, Math.round((diaCiclo / ciclo) * 100))
  );

  return {
    ciclo,
    fluxo,
    diaCiclo,
    menstruandoAgora,
    emAtraso,
    diasEmAtraso,
    diasParaProxima,
    proximaMenstruacao,
    emPeriodoFertil,
    diasAteFertil,
    diasAteOvulacao,
    inicioFertilAtual,
    fimFertilAtual,
    inicioProximoFertil,
    fimProximoFertil,
    fase,
    infoFase: FASES[fase],
    progressoCiclo,
  };
}

export function statusDoDia(
  perfil: PerfilCiclo,
  data: Date,
  referencia: Date = new Date()
): StatusDia {
  const dia = startOfDay(data);
  const hoje = startOfDay(referencia);
  const ultima = parseDataISO(perfil.data_ultima_menstruacao);

  if (dia < ultima) {
    return {
      diaCiclo: null,
      fase: null,
      isMest: false,
      isFertil: false,
      isOvulacao: false,
      previsto: false,
    };
  }

  const ciclo = normalizarCiclo(perfil.duracao_ciclo);
  const fluxo = normalizarFluxo(perfil.duracao_fluxo);
  const diaOvul = diaDaOvulacaoDoPerfil(perfil, ciclo);

  const diferenca = differenceInCalendarDays(dia, ultima);
  const ciclosCompletos = Math.floor(diferenca / ciclo);
  const diaCiclo = (diferenca % ciclo) + 1;
  const inicio = addDays(ultima, ciclosCompletos * ciclo);
  const ovulacao = addDays(inicio, diaOvul - 1);
  const inicioFertil = addDays(ovulacao, -5);
  const fimFertil = addDays(ovulacao, 1);

  const isOvulacao = diaCiclo === diaOvul;
  const isMest = diaCiclo <= fluxo;
  const dentroDoFertil = dia >= inicioFertil && dia <= fimFertil;
  const isFertil = dentroDoFertil && !isOvulacao;

  let fase: FaseCiclo;
  if (isMest) {
    fase = "menstrual";
  } else if (dentroDoFertil) {
    fase = "ovulatoria";
  } else if (dia < inicioFertil) {
    fase = "folicular";
  } else {
    fase = "lutea";
  }

  return {
    diaCiclo,
    fase,
    isMest,
    isFertil,
    isOvulacao,
    previsto: dia > hoje,
  };
}

/* --------------------------------------------------------------------------
   Formatação
   -------------------------------------------------------------------------- */

export function formatarDataCurta(data: Date): string {
  return format(data, "d 'de' MMM", { locale: ptBR });
}

export function formatarDataLonga(data: Date): string {
  return format(data, "EEEE, d 'de' MMMM", { locale: ptBR });
}

export function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function textoDias(dias: number): string {
  if (dias === 0) return "hoje";
  if (dias === 1) return "amanhã";
  return `em ${dias} dias`;
}
