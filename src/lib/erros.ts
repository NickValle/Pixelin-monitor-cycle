export function mensagemErro(erro: unknown): string {
  if (erro instanceof Error) return erro.message;

  if (typeof erro === "object" && erro !== null && "message" in erro) {
    const dados = erro as { message?: unknown; code?: unknown };
    if (typeof dados.message === "string") {
      const texto = dados.message;
      const textoMinusc = texto.toLowerCase();

      if (
        dados.code === "42501" ||
        textoMinusc.includes("row-level security") ||
        textoMinusc.includes("permission denied")
      ) {
        return "o banco bloqueou a gravação por política de acesso (RLS) na tabela perfis_ciclo.";
      }

      return texto;
    }
  }

  return "Erro desconhecido.";
}
