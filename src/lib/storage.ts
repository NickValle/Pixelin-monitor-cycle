/* Armazenamento local simples e tolerante a falhas (modo privado, quota etc.). */

export function lerJson<T>(chave: string, fallback: T): T {
  try {
    const bruto = window.localStorage.getItem(chave);
    if (!bruto) return fallback;
    return JSON.parse(bruto) as T;
  } catch {
    return fallback;
  }
}

export function salvarJson<T>(chave: string, valor: T): void {
  try {
    window.localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem armazenamento disponível: a tela continua funcionando na sessão */
  }
}

export function removerChave(chave: string): void {
  try {
    window.localStorage.removeItem(chave);
  } catch {
    /* ignora */
  }
}

export function chaveLocal(usuarioId: string | null | undefined, nome: string): string {
  return `pixelin:${nome}:${usuarioId ?? "anon"}`;
}
