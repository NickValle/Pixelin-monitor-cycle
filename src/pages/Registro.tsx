import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { addDays, format, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  CalendarBlank,
  CaretLeft,
  CaretRight,
  Check,
  Drop,
  NotePencil,
  Sparkle,
  Trash,
} from "phosphor-react";
import { AppShell } from "../components/AppShell";
import {
  Alert,
  Chip,
  Field,
  Modal,
  PageHeader,
  PageLoading,
  PillButton,
  SectionTitle,
  Tag,
} from "../components/ui";
import { SeletorHumor } from "../components/SeletorHumor";
import { usePerfil } from "../lib/usePerfil";
import { useToast } from "../lib/toast";
import {
  capitalizar,
  FASES,
  formatarISO,
  hojeZerado,
  parseDataISO,
  statusDoDia,
  type PerfilCiclo,
} from "../lib/ciclo";
import {
  FLUXOS,
  lerDiario,
  removerRegistro,
  salvarRegistro,
  SINTOMAS,
  type FluxoId,
  type HumorId,
} from "../lib/diario";

function dataInicial(valor: string | null): Date {
  const hoje = hojeZerado();
  if (!valor) return hoje;
  const data = parseDataISO(valor);
  if (Number.isNaN(data.getTime())) return hoje;
  return data > hoje ? hoje : data;
}

function FormularioRegistro({
  usuarioId,
  data,
  perfil,
  onSaved,
}: {
  usuarioId: string;
  data: Date;
  perfil: PerfilCiclo;
  onSaved: () => void;
}) {
  const dataISO = formatarISO(data);
  const { mostrar } = useToast();
  const [registro] = useState(() => lerDiario(usuarioId)[dataISO]);
  const [humor, setHumor] = useState<HumorId | undefined>(registro?.humor);
  const [fluxo, setFluxo] = useState<FluxoId | undefined>(registro?.fluxo);
  const [sintomas, setSintomas] = useState<string[]>(
    registro?.sintomas ?? []
  );
  const [nota, setNota] = useState(registro?.nota ?? "");
  const [jaRegistrado, setJaRegistrado] = useState(Boolean(registro));
  const [confirmarApagar, setConfirmarApagar] = useState(false);

  const status = statusDoDia(perfil, data);
  const infoFase = status.fase ? FASES[status.fase] : null;
  const semConteudo =
    !humor && !fluxo && sintomas.length === 0 && nota.trim().length === 0;

  function alternarSintoma(sintoma: string) {
    setSintomas((atuais) =>
      atuais.includes(sintoma)
        ? atuais.filter((item) => item !== sintoma)
        : [...atuais, sintoma]
    );
  }

  function salvar() {
    salvarRegistro(usuarioId, dataISO, {
      humor,
      fluxo,
      sintomas,
      nota: nota.trim() || undefined,
      atualizadoEm: new Date().toISOString(),
    });
    setJaRegistrado(true);
    mostrar("Registro salvo neste aparelho.");
    onSaved();
  }

  function apagar() {
    removerRegistro(usuarioId, dataISO);
    setHumor(undefined);
    setFluxo(undefined);
    setSintomas([]);
    setNota("");
    setJaRegistrado(false);
    setConfirmarApagar(false);
    mostrar("Registro apagado.");
    onSaved();
  }

  return (
    <>
      <section className="card animate-rise delay-1" aria-labelledby="registro-titulo">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <SectionTitle>
              <span id="registro-titulo">Seu registro</span>
            </SectionTitle>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              {infoFase
                ? `Dia ${status.diaCiclo} do ciclo • fase ${infoFase.titulo.toLowerCase()}`
                : "Sem previsão de ciclo para este dia."}
            </p>
          </div>
          {jaRegistrado && <Tag tone="lime">já registrado</Tag>}
        </div>

        <div className="mt-5 flex flex-col gap-6">
          <div>
            <SectionTitle
              action={
                <span className="text-xs font-semibold text-[var(--ink-soft)]">
                  toque em um
                </span>
              }
            >
              Humor
            </SectionTitle>
            <div className="mt-3">
              <SeletorHumor valor={humor} onChange={setHumor} />
            </div>
          </div>

          <hr className="row-divider" />

          <Field label="Fluxo">
            <div className="flex flex-wrap gap-2">
              {FLUXOS.map((opcao) => (
                <Chip
                  key={opcao.id}
                  active={fluxo === opcao.id}
                  onClick={() =>
                    setFluxo((atual) =>
                      atual === opcao.id ? undefined : opcao.id
                    )
                  }
                  icon={<Drop size={17} weight="bold" aria-hidden="true" />}
                >
                  {opcao.label}
                </Chip>
              ))}
            </div>
            <p className="field-hint">
              O fluxo aqui não muda suas previsões. Para registrar a
              menstruação, use o calendário.
            </p>
          </Field>

          <Field label="Sintomas" optional>
            <div className="flex flex-wrap gap-2">
              {SINTOMAS.map((sintoma) => (
                <button
                  key={sintoma}
                  type="button"
                  className="tag-select"
                  aria-pressed={sintomas.includes(sintoma)}
                  onClick={() => alternarSintoma(sintoma)}
                >
                  {sintomas.includes(sintoma) && (
                    <Check size={16} weight="bold" aria-hidden="true" />
                  )}
                  {sintoma}
                </button>
              ))}
            </div>
          </Field>

          <Field
            label="Nota do dia"
            optional
            hint="Algo que você quer lembrar depois. Máximo de 500 caracteres."
          >
            <textarea
              className="input"
              value={nota}
              onChange={(evento) => setNota(evento.target.value)}
              placeholder="Como foi seu dia? Alguma coisa te marcou?"
              maxLength={500}
              aria-label="Nota do dia"
            />
          </Field>

          {jaRegistrado && (
            <Alert tone="success">
              Este dia já tem registro. Salvar de novo atualiza o que está
              aqui.
            </Alert>
          )}

          <PillButton
            block
            onClick={salvar}
            disabled={semConteudo && !jaRegistrado}
            icon={<Check size={18} weight="bold" aria-hidden="true" />}
          >
            {jaRegistrado ? "Atualizar registro" : "Salvar registro"}
          </PillButton>

          {jaRegistrado && (
            <button
              type="button"
              className="flex items-center justify-center gap-2 text-sm font-bold text-[var(--danger-ink)]"
              onClick={() => setConfirmarApagar(true)}
            >
              <Trash size={16} weight="bold" aria-hidden="true" />
              Apagar registro deste dia
            </button>
          )}

          <div className="card-footer">
            <strong>Seus registros ficam só neste aparelho.</strong> Nada de
            humor, sintomas ou notas é enviado para fora daqui.
          </div>
        </div>
      </section>

      <Modal
        open={confirmarApagar}
        onClose={() => setConfirmarApagar(false)}
        title="Apagar este registro?"
        footer={
          <div className="flex flex-col gap-3">
            <PillButton block onClick={apagar}>
              Sim, apagar
            </PillButton>
            <PillButton
              block
              variant="secondary"
              onClick={() => setConfirmarApagar(false)}
            >
              Cancelar
            </PillButton>
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
          O humor, fluxo, sintomas e a nota deste dia serão removidos deste
          aparelho. Não dá para desfazer.
        </p>
      </Modal>
    </>
  );
}

export default function Registro() {
  const [searchParams] = useSearchParams();
  const { usuario, perfil, carregando } = usePerfil();
  const [data, setData] = useState<Date>(() =>
    dataInicial(searchParams.get("data"))
  );
  const [, setRevisao] = useState(0);

  if (carregando || !usuario || !perfil) {
    return (
      <AppShell>
        <PageLoading />
      </AppShell>
    );
  }

  const hoje = hojeZerado();
  const ehHoje = isSameDay(data, hoje);
  const podeAvancar = data < hoje;
  const dataISO = formatarISO(data);
  const temRegistro = Boolean(lerDiario(usuario.id)[dataISO]);

  function mudarDia(delta: number) {
    setData((atual) => {
      const proxima = addDays(atual, delta);
      return proxima > hoje ? atual : proxima;
    });
  }

  return (
    <AppShell>
      <PageHeader
        tag="registro diário"
        title={
          ehHoje ? (
            <>
              Como você está
              <br />
              <span className="accent">hoje</span>?
            </>
          ) : (
            <>
              Como foi
              <br />
              <span className="accent">
                {format(data, "d 'de' MMMM", { locale: ptBR })}
              </span>
              ?
            </>
          )
        }
        description="Humor, fluxo e sintomas em um cantinho só seu. Leva menos de um minuto."
      />

      <section
        className="card-inner animate-rise"
        aria-label="Escolher o dia do registro"
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            className="icon-btn"
            onClick={() => mudarDia(-1)}
            aria-label="Dia anterior"
          >
            <CaretLeft size={20} weight="bold" aria-hidden="true" />
          </button>

          <div className="text-center">
            <p className="flex items-center justify-center gap-1.5 text-sm font-bold">
              <CalendarBlank size={16} weight="bold" aria-hidden="true" />
              {capitalizar(
                format(data, "EEE, d 'de' MMM", { locale: ptBR })
              )}
            </p>
            <div className="mt-1 flex items-center justify-center gap-2">
              {ehHoje ? (
                <Tag tone="lime" plain>
                  hoje
                </Tag>
              ) : (
                <button
                  type="button"
                  className="text-xs font-bold text-[var(--brand-text)] underline decoration-2 underline-offset-4"
                  onClick={() => setData(hoje)}
                >
                  voltar para hoje
                </button>
              )}
              {temRegistro && <Tag tone="lilac">com registro</Tag>}
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={() => mudarDia(1)}
            disabled={!podeAvancar}
            aria-label="Próximo dia"
          >
            <CaretRight size={20} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </section>

      <FormularioRegistro
        key={`${usuario.id}-${dataISO}`}
        usuarioId={usuario.id}
        data={data}
        perfil={perfil}
        onSaved={() => setRevisao((valor) => valor + 1)}
      />

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[var(--ink-soft)]">
        <NotePencil size={14} weight="bold" aria-hidden="true" />
        Registro rápido, sem julgamento.
        <Sparkle size={12} weight="fill" aria-hidden="true" />
      </p>
    </AppShell>
  );
}
