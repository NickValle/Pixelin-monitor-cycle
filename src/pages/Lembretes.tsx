import { useEffect, useState, type ReactNode } from "react";
import {
  Bell,
  Check,
  Clock,
  Drop,
  Heartbeat,
  Pill,
  Plus,
  Trash,
} from "phosphor-react";
import { AppShell } from "../components/AppShell";
import {
  Alert,
  Field,
  Modal,
  PageHeader,
  PageLoading,
  PillButton,
  SectionTitle,
  Tag,
  Toggle,
} from "../components/ui";
import { usePerfil } from "../lib/usePerfil";
import { useToast } from "../lib/toast";
import { chaveLocal, lerJson, salvarJson } from "../lib/storage";

type TipoPilula = "continuo" | "pausas";

interface Pilula {
  nome: string;
  tipo: TipoPilula;
}

interface LembretesSalvos {
  inicioMenstr: boolean;
  fimMenstr: boolean;
  alertaRegistrar: boolean;
  alertaFertil: boolean;
  alertaOvulacao: boolean;
  pilula: Pilula | null;
  horarios: string[];
  alertaTomarPilula: boolean;
  alertaRegistrarPilula: boolean;
  beberAgua: boolean;
  comerFrutas: boolean;
  lembreteCiclo: boolean;
}

type ChaveBooleana =
  | "inicioMenstr"
  | "fimMenstr"
  | "alertaRegistrar"
  | "alertaFertil"
  | "alertaOvulacao"
  | "alertaTomarPilula"
  | "alertaRegistrarPilula"
  | "beberAgua"
  | "comerFrutas"
  | "lembreteCiclo";

const PADRAO: LembretesSalvos = {
  inicioMenstr: true,
  fimMenstr: true,
  alertaRegistrar: true,
  alertaFertil: true,
  alertaOvulacao: true,
  pilula: null,
  horarios: [],
  alertaTomarPilula: false,
  alertaRegistrarPilula: false,
  beberAgua: false,
  comerFrutas: false,
  lembreteCiclo: false,
};

function carregarLembretes(usuarioId: string): LembretesSalvos {
  const salvos = lerJson<Partial<LembretesSalvos>>(
    chaveLocal(usuarioId, "lembretes"),
    {}
  );

  return {
    ...PADRAO,
    ...Object.fromEntries(
      Object.entries(salvos).filter(([, valor]) => typeof valor === "boolean")
    ),
    pilula:
      salvos.pilula &&
      typeof salvos.pilula.nome === "string" &&
      (salvos.pilula.tipo === "continuo" || salvos.pilula.tipo === "pausas")
        ? salvos.pilula
        : null,
    horarios: Array.isArray(salvos.horarios)
      ? salvos.horarios.filter(
          (horario) => typeof horario === "string" && /^\d{2}:\d{2}$/.test(horario)
        )
      : [],
  };
}

function LinhaToggle({
  titulo,
  descricao,
  ativo,
  onChange,
}: {
  titulo: string;
  descricao: string;
  ativo: boolean;
  onChange: (valor: boolean) => void;
}) {
  return (
    <div className="toggle-row">
      <div>
        <p className="toggle-row-title">{titulo}</p>
        <p className="toggle-row-desc">{descricao}</p>
      </div>
      <Toggle checked={ativo} onChange={onChange} label={titulo} />
    </div>
  );
}

const OPCOES_CICLO: {
  chave: ChaveBooleana;
  titulo: string;
  descricao: string;
}[] = [
  {
    chave: "inicioMenstr",
    titulo: "Início da menstruação",
    descricao: "Me lembrar da proximidade da menstruação.",
  },
  {
    chave: "fimMenstr",
    titulo: "Fim da menstruação",
    descricao: "Me lembrar de registrar o fim do fluxo.",
  },
  {
    chave: "alertaRegistrar",
    titulo: "Registrar menstruação",
    descricao: "Um toque quando o período começar.",
  },
  {
    chave: "alertaFertil",
    titulo: "Alerta de fertilidade",
    descricao: "Avisar quando a janela fértil estiver perto.",
  },
  {
    chave: "alertaOvulacao",
    titulo: "Alerta de ovulação",
    descricao: "Avisar quando a ovulação estiver perto.",
  },
];

const OPCOES_PILULA: {
  chave: ChaveBooleana;
  titulo: string;
  descricao: string;
}[] = [
  {
    chave: "alertaTomarPilula",
    titulo: "Alerta para tomar pílula",
    descricao: "Me lembrar no horário escolhido.",
  },
  {
    chave: "alertaRegistrarPilula",
    titulo: "Alerta para registrar pílula",
    descricao: "Me lembrar de marcar que tomei.",
  },
];

function ModalPilula({
  inicial,
  onClose,
  onSave,
  onRemove,
}: {
  inicial: Pilula | null;
  onClose: () => void;
  onSave: (pilula: Pilula) => void;
  onRemove: () => void;
}) {
  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [tipo, setTipo] = useState<TipoPilula | "">(inicial?.tipo ?? "");
  const podeSalvar = nome.trim().length > 0 && tipo !== "";

  return (
    <Modal
      open
      onClose={onClose}
      title={inicial ? "Editar pílula" : "Adicionar pílula"}
      footer={
        <div className="flex flex-col gap-3">
          <PillButton
            block
            disabled={!podeSalvar}
            onClick={() => {
              if (!podeSalvar) return;
              onSave({ nome: nome.trim(), tipo: tipo as TipoPilula });
            }}
            icon={<Check size={18} weight="bold" aria-hidden="true" />}
          >
            Salvar
          </PillButton>
          <PillButton block variant="secondary" onClick={onClose}>
            Cancelar
          </PillButton>
          {inicial && (
            <button
              type="button"
              className="flex items-center justify-center gap-2 py-2 text-sm font-bold text-[var(--danger-ink)]"
              onClick={onRemove}
            >
              <Trash size={16} weight="bold" aria-hidden="true" />
              Remover pílula
            </button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Nome do anticoncepcional">
          <input
            className="input"
            type="text"
            value={nome}
            onChange={(evento) => setNome(evento.target.value)}
            onKeyDown={(evento) => {
              if (evento.key === "Enter" && podeSalvar) {
                evento.preventDefault();
                onSave({ nome: nome.trim(), tipo: tipo as TipoPilula });
              }
            }}
            placeholder="Ex.: Yasmin, Diane..."
            maxLength={40}
            aria-label="Nome do anticoncepcional"
            autoFocus
          />
        </Field>

        <Field label="Tipo de uso">
          <div className="flex flex-wrap gap-2">
            <TagToggle
              ativo={tipo === "continuo"}
              onClick={() => setTipo("continuo")}
            >
              Uso contínuo
            </TagToggle>
            <TagToggle
              ativo={tipo === "pausas"}
              onClick={() => setTipo("pausas")}
            >
              Com pausas
            </TagToggle>
          </div>
        </Field>

        <p className="text-xs leading-relaxed text-[var(--ink-soft)]">
          O nome e o tipo ficam salvos só neste aparelho. O Pixelin não envia
          nada para fora.
        </p>
      </div>
    </Modal>
  );
}

function TagToggle({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="tag-select"
      aria-pressed={ativo}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function ConteudoLembretes({ usuarioId }: { usuarioId: string }) {
  const { mostrar } = useToast();
  const [lembretes, setLembretes] = useState<LembretesSalvos>(() =>
    carregarLembretes(usuarioId)
  );
  const [modalAberto, setModalAberto] = useState(false);
  const [adicionandoHorario, setAdicionandoHorario] = useState(false);
  const [novoHorario, setNovoHorario] = useState("08:00");

  useEffect(() => {
    salvarJson(chaveLocal(usuarioId, "lembretes"), lembretes);
  }, [lembretes, usuarioId]);

  function atualizar(chave: ChaveBooleana, valor: boolean) {
    setLembretes((atual) => ({ ...atual, [chave]: valor }));
  }

  function salvarPilula(pilula: Pilula) {
    setLembretes((atual) => ({ ...atual, pilula }));
    setModalAberto(false);
    mostrar("Pílula salva.");
  }

  function removerPilula() {
    setLembretes((atual) => ({ ...atual, pilula: null, horarios: [] }));
    setModalAberto(false);
    mostrar("Pílula removida.");
  }

  function adicionarHorario() {
    if (!novoHorario) return;
    setLembretes((atual) => ({
      ...atual,
      horarios: Array.from(new Set([...atual.horarios, novoHorario])).sort(),
    }));
    setAdicionandoHorario(false);
    setNovoHorario("08:00");
    mostrar("Horário adicionado.");
  }

  function removerHorario(horario: string) {
    setLembretes((atual) => ({
      ...atual,
      horarios: atual.horarios.filter((item) => item !== horario),
    }));
  }

  return (
    <>
      <PageHeader
        tag="lembretes"
        title={
          <>
            A gente lembra
            <br />
            <span className="accent">por você</span>.
          </>
        }
        description="Escolha o que quer acompanhar. Os lembretes ficam salvos neste aparelho."
      />

      <Alert tone="info" title="Notificações do sistema">
        Ainda não enviamos notificações push. Por enquanto, seus lembretes ficam
        salvos aqui para você consultar quando quiser.
      </Alert>

      <section className="section animate-rise delay-1">
        <SectionTitle>
          <span className="flex items-center gap-2">
            <Drop size={18} weight="bold" aria-hidden="true" />
            Menstruação e fertilidade
          </span>
        </SectionTitle>
        <div className="card">
          {OPCOES_CICLO.map((opcao, indice) => (
            <div key={opcao.chave}>
              <LinhaToggle
                titulo={opcao.titulo}
                descricao={opcao.descricao}
                ativo={lembretes[opcao.chave]}
                onChange={(valor) => atualizar(opcao.chave, valor)}
              />
              {indice < OPCOES_CICLO.length - 1 && (
                <hr className="row-divider" />
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="section animate-rise delay-2">
        <SectionTitle>
          <span className="flex items-center gap-2">
            <Pill size={18} weight="bold" aria-hidden="true" />
            Medicamento
          </span>
        </SectionTitle>
        <div className="card">
          {lembretes.pilula ? (
            <div className="flex items-start justify-between gap-3 pb-3">
              <div className="flex items-start gap-3">
                <span
                  className="icon-circle icon-circle-soft"
                  aria-hidden="true"
                >
                  <Pill size={20} weight="bold" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[var(--brand-text)]">
                    {lembretes.pilula.nome}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--ink-soft)]">
                    {lembretes.pilula.tipo === "continuo"
                      ? "Uso contínuo"
                      : "Com pausas"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalAberto(true)}
                className="inline-flex min-h-11 items-center px-1 text-xs font-bold text-[var(--brand-text)] underline decoration-2 underline-offset-4"
              >
                editar
              </button>
            </div>
          ) : (
            <div className="flex items-start gap-3 pb-3">
              <span className="icon-circle icon-circle-soft" aria-hidden="true">
                <Pill size={20} weight="bold" />
              </span>
              <div>
                <p className="text-sm font-bold">Nenhuma pílula cadastrada</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-soft)]">
                  Cadastre para guardar o nome e os horários.
                </p>
              </div>
            </div>
          )}

          <PillButton
            block
            variant="secondary"
            size="sm"
            onClick={() => setModalAberto(true)}
            icon={<Plus size={16} weight="bold" aria-hidden="true" />}
          >
            {lembretes.pilula ? "Alterar pílula" : "Adicionar pílula"}
          </PillButton>

          <hr className="row-divider my-4" />

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--ink-soft)]">
              Horários
            </p>

            {lembretes.horarios.length === 0 && !adicionandoHorario && (
              <p className="mt-2 text-sm text-[var(--ink-soft)]">
                Nenhum horário cadastrado ainda.
              </p>
            )}

            {lembretes.horarios.map((horario) => (
              <div
                key={horario}
                className="mt-2 flex items-center justify-between gap-3 rounded-2xl border-[1.5px] border-[var(--cream-line)] bg-[var(--cream-2)] px-4 py-2.5"
              >
                <span className="flex items-center gap-2 text-sm font-bold">
                  <Clock size={16} weight="bold" aria-hidden="true" />
                  {horario}
                </span>
                <button
                  type="button"
                  onClick={() => removerHorario(horario)}
                  className="grid h-8 w-8 place-items-center rounded-full text-[var(--danger-ink)] hover:bg-[var(--cream)]"
                  aria-label={`Remover horário ${horario}`}
                >
                  <Trash size={15} weight="bold" aria-hidden="true" />
                </button>
              </div>
            ))}

            {adicionandoHorario ? (
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="time"
                  className="input flex-1 min-w-0"
                  value={novoHorario}
                  onChange={(evento) => setNovoHorario(evento.target.value)}
                  aria-label="Novo horário da pílula"
                  autoFocus
                />
                <PillButton
                  size="sm"
                  onClick={adicionarHorario}
                  aria-label="Confirmar horário"
                >
                  <Check size={16} weight="bold" aria-hidden="true" />
                </PillButton>
                <PillButton
                  size="sm"
                  variant="secondary"
                  onClick={() => setAdicionandoHorario(false)}
                  aria-label="Cancelar horário"
                >
                  <Trash size={16} weight="bold" aria-hidden="true" />
                </PillButton>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAdicionandoHorario(true)}
                className="mt-3 flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--brand-text)]"
              >
                <Plus size={16} weight="bold" aria-hidden="true" />
                Adicionar horário
              </button>
            )}
          </div>

          <hr className="row-divider my-4" />

          {OPCOES_PILULA.map((opcao, indice) => (
            <div key={opcao.chave}>
              <LinhaToggle
                titulo={opcao.titulo}
                descricao={opcao.descricao}
                ativo={lembretes[opcao.chave]}
                onChange={(valor) => atualizar(opcao.chave, valor)}
              />
              {indice < OPCOES_PILULA.length - 1 && (
                <hr className="row-divider" />
              )}
            </div>
          ))}

          <div className="card-footer">
            <strong>Como te ajuda:</strong> pílula e horários ficam salvos neste
            aparelho para você consultar rápido.
          </div>
        </div>
      </section>

      <section className="section animate-rise delay-2">
        <SectionTitle>
          <span className="flex items-center gap-2">
            <Heartbeat size={18} weight="bold" aria-hidden="true" />
            Estilo de vida
          </span>
        </SectionTitle>
        <div className="card">
          <LinhaToggle
            titulo="Beber água"
            descricao="Me lembrar de beber água durante o dia."
            ativo={lembretes.beberAgua}
            onChange={(valor) => atualizar("beberAgua", valor)}
          />
          <hr className="row-divider" />
          <LinhaToggle
            titulo="Comer frutas"
            descricao="Me lembrar de incluir frutas no dia."
            ativo={lembretes.comerFrutas}
            onChange={(valor) => atualizar("comerFrutas", valor)}
          />
        </div>
      </section>

      <section className="section animate-rise delay-3">
        <SectionTitle>
          <span className="flex items-center gap-2">
            <Bell size={18} weight="bold" aria-hidden="true" />
            Notificação
          </span>
        </SectionTitle>
        <div className="card">
          <LinhaToggle
            titulo="Lembrete da fase do ciclo"
            descricao="Avisar quando mudar para outra fase do seu ciclo."
            ativo={lembretes.lembreteCiclo}
            onChange={(valor) => atualizar("lembreteCiclo", valor)}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-center gap-2 px-2">
        <Tag tone="lime">salvo neste aparelho</Tag>
        <span className="text-xs text-[var(--ink-soft)]">
          Você pode mudar quando quiser.
        </span>
      </div>

      {modalAberto && (
        <ModalPilula
          key={lembretes.pilula?.nome ?? "nova"}
          inicial={lembretes.pilula}
          onClose={() => setModalAberto(false)}
          onSave={salvarPilula}
          onRemove={removerPilula}
        />
      )}
    </>
  );
}

export default function Lembretes() {
  const { usuario, perfil, carregando } = usePerfil();

  if (carregando || !usuario || !perfil) {
    return (
      <AppShell>
        <PageLoading />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <ConteudoLembretes key={usuario.id} usuarioId={usuario.id} />
    </AppShell>
  );
}
