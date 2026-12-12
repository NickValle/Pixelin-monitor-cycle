/* Registro diário — humor, fluxo, sintomas e nota.
   Fica só no aparelho (localStorage), por conta/usuário. */

import { chaveLocal, lerJson, salvarJson } from "./storage";

export const HUMORES = [
  { id: "calma", label: "Calma" },
  { id: "feliz", label: "Feliz" },
  { id: "radiante", label: "Radiante" },
  { id: "sensivel", label: "Sensível" },
  { id: "cansada", label: "Cansada" },
  { id: "irritada", label: "Irritada" },
  { id: "ansiosa", label: "Ansiosa" },
  { id: "triste", label: "Triste" },
] as const;

export type HumorId = (typeof HUMORES)[number]["id"];

export const FLUXOS = [
  { id: "nenhum", label: "Nenhum" },
  { id: "leve", label: "Leve" },
  { id: "medio", label: "Médio" },
  { id: "intenso", label: "Intenso" },
] as const;

export type FluxoId = (typeof FLUXOS)[number]["id"];

export const SINTOMAS = [
  "Cólica",
  "Dor de cabeça",
  "Inchaço",
  "Acne",
  "Insônia",
  "Náusea",
  "Fome extra",
  "Seios sensíveis",
  "Cansaço",
  "Dor nas costas",
] as const;

export interface RegistroDiario {
  humor?: HumorId;
  fluxo?: FluxoId;
  sintomas: string[];
  nota?: string;
  atualizadoEm: string;
}

export type Diario = Record<string, RegistroDiario>;

export function lerDiario(usuarioId: string | null | undefined): Diario {
  return lerJson<Diario>(chaveLocal(usuarioId, "diario"), {});
}

export function salvarRegistro(
  usuarioId: string | null | undefined,
  dataISO: string,
  registro: RegistroDiario
): void {
  const diario = lerDiario(usuarioId);
  diario[dataISO] = registro;
  salvarJson(chaveLocal(usuarioId, "diario"), diario);
}

export function removerRegistro(
  usuarioId: string | null | undefined,
  dataISO: string
): void {
  const diario = lerDiario(usuarioId);
  delete diario[dataISO];
  salvarJson(chaveLocal(usuarioId, "diario"), diario);
}

export function listarRegistros(
  usuarioId: string | null | undefined
): { data: string; registro: RegistroDiario }[] {
  const diario = lerDiario(usuarioId);
  return Object.entries(diario)
    .map(([data, registro]) => ({ data, registro }))
    .sort((a, b) => b.data.localeCompare(a.data));
}

export function contarSintomas(
  usuarioId: string | null | undefined
): { sintoma: string; total: number }[] {
  const contagem = new Map<string, number>();
  for (const { registro } of listarRegistros(usuarioId)) {
    for (const sintoma of registro.sintomas ?? []) {
      contagem.set(sintoma, (contagem.get(sintoma) ?? 0) + 1);
    }
  }
  return Array.from(contagem.entries())
    .map(([sintoma, total]) => ({ sintoma, total }))
    .sort((a, b) => b.total - a.total);
}

export function rotuloHumor(id: HumorId | undefined): string | null {
  return HUMORES.find((h) => h.id === id)?.label ?? null;
}

export function rotuloFluxo(id: FluxoId | undefined): string | null {
  return FLUXOS.find((f) => f.id === id)?.label ?? null;
}
