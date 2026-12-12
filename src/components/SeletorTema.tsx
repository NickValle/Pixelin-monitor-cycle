import {
  TEMAS_DISPONIVEIS,
  type Tema,
} from "../lib/preferencias";

function estiloTema(cores: [string, string, string]) {
  return {
    background: `conic-gradient(from -40deg, ${cores[0]} 0 38%, ${cores[1]} 38% 69%, ${cores[2]} 69% 100%)`,
  };
}

export function SeletorTema({
  valor,
  onChange,
}: {
  valor: Tema;
  onChange: (tema: Tema) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 min-[360px]:grid-cols-4">
      {TEMAS_DISPONIVEIS.map((opcao) => (
        <button
          key={opcao.id}
          type="button"
          className="theme-option"
          aria-pressed={valor === opcao.id}
          onClick={() => onChange(opcao.id)}
        >
          <span
            className="theme-circle"
            style={estiloTema(opcao.cores)}
            aria-hidden="true"
          />
          <span>{opcao.nome}</span>
        </button>
      ))}
    </div>
  );
}
