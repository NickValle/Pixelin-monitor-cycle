const BASE =
  "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons";

export const ICONES = {
  flor: `${BASE}/flor.svg`,
  calendario: `${BASE}/calendario.svg`,
  adicionar: `${BASE}/adicionar.svg`,
  coracao: `${BASE}/coracao.svg`,
  grafico: `${BASE}/grafico.svg`,
  ciclo: `${BASE}/ciclo.svg`,
  fertil: `${BASE}/fertil.svg`,
  ovulacao: `${BASE}/ovulacao.svg`,
  menstruacao: `${BASE}/menstruacao.svg`,
  configuracoes: `${BASE}/configuracoes.svg`,
  notificacoes: `${BASE}/notificacoes.svg`,
  starHappy: `${BASE}/star-happy.svg`,
  setaDireita: `${BASE}/seta-direita.svg`,
} as const;

export type NomeIcone = keyof typeof ICONES;
