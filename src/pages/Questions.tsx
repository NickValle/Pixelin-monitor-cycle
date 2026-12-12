import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarBlank,
  Check,
  Drop,
  Sparkle,
} from "phosphor-react";
import { Brand } from "../components/TopBar";
import {
  Alert,
  Chip,
  Field,
  PillButton,
  ProgressBar,
  Tag,
  Toggle,
} from "../components/ui";
import { useToast } from "../lib/toast";
import { tocarClique } from "../lib/som";
import { supabase } from "../supabase/supabase";
import {
  diaDaOvulacao,
  diaDaOvulacaoDoPerfil,
  formatarISO,
  parseDataISO,
  type PerfilCiclo,
} from "../lib/ciclo";
import { addDays } from "date-fns";
import { registrarCiclo } from "../lib/historico";

const VOLUMES = [
  { valor: "leve", rotulo: "Leve" },
  { valor: "medio", rotulo: "Médio" },
  { valor: "intenso", rotulo: "Intenso" },
];

function calcularOvulacao(ultimaMenstruacao: string, ciclo: number): string {
  if (!ultimaMenstruacao) return "";
  const data = addDays(
    parseDataISO(ultimaMenstruacao),
    diaDaOvulacao(ciclo) - 1
  );
  return formatarISO(data);
}

function Contador({
  rotulo,
  valor,
  onChange,
  minimo,
  maximo,
  unidade,
}: {
  rotulo: string;
  valor: number;
  onChange: (valor: number) => void;
  minimo: number;
  maximo: number;
  unidade: string;
}) {
  return (
    <Field label={rotulo}>
      <div className="flex items-center gap-3 rounded-[18px] border-[1.5px] border-[var(--cream-line)] bg-[var(--cream-2)] px-3 py-2.5">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(Math.max(minimo, valor - 1))}
          aria-label={`Diminuir ${rotulo.toLowerCase()}`}
        >
          <span className="text-xl font-bold leading-none">−</span>
        </button>
        <div className="flex flex-1 items-baseline justify-center gap-1.5">
          <span
            className="display text-[2rem]"
            aria-live="polite"
          >
            {valor}
          </span>
          <span className="text-sm font-semibold text-[var(--ink-soft)]">
            {unidade}
          </span>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(Math.min(maximo, valor + 1))}
          aria-label={`Aumentar ${rotulo.toLowerCase()}`}
        >
          <span className="text-xl font-bold leading-none">+</span>
        </button>
      </div>
    </Field>
  );
}

export default function Questions() {
  const navigate = useNavigate();
  const { mostrar } = useToast();
  const [passo, setPasso] = useState(1);

  const [ultimaMenstruacao, setUltimaMenstruacao] = useState("");
  const [nascimento, setNascimento] = useState("");
  const [duracaoCiclo, setDuracaoCiclo] = useState(28);
  const [volumeFluxo, setVolumeFluxo] = useState("");
  const [duracaoFluxo, setDuracaoFluxo] = useState(5);
  const [ovulacaoManual, setOvulacaoManual] = useState("");
  const [ovulacaoAuto, setOvulacaoAuto] = useState(true);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const hoje = formatarISO(new Date());
  const ovulacaoCalculada = calcularOvulacao(ultimaMenstruacao, duracaoCiclo);
  const ovulacaoMinima = ultimaMenstruacao
    ? formatarISO(addDays(parseDataISO(ultimaMenstruacao), 1))
    : undefined;
  const ovulacaoMaxima = ultimaMenstruacao
    ? formatarISO(
        addDays(parseDataISO(ultimaMenstruacao), duracaoCiclo - 1)
      )
    : undefined;

  useEffect(() => {
    let ativo = true;

    async function preencherComPerfil() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!ativo) return;

      if (!user) {
        navigate("/login", { replace: true });
        return;
      }

      const { data } = await supabase
        .from("perfis_ciclo")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (!ativo || !data) return;

      const perfil = data as PerfilCiclo;
      const ciclo = perfil.duracao_ciclo ?? 28;
      const ovulacaoManual =
        diaDaOvulacaoDoPerfil(perfil, ciclo) !== diaDaOvulacao(ciclo);

      setUltimaMenstruacao(perfil.data_ultima_menstruacao ?? "");
      setNascimento(perfil.data_nascimento ?? "");
      setDuracaoCiclo(ciclo);
      setVolumeFluxo(perfil.volume_fluxo ?? "");
      setDuracaoFluxo(perfil.duracao_fluxo ?? 5);
      setOvulacaoManual(perfil.data_ovulacao ?? "");
      setOvulacaoAuto(!ovulacaoManual);
    }

    void preencherComPerfil();

    return () => {
      ativo = false;
    };
  }, [navigate]);

  function aplicarUltimaMenstruacao(valor: string) {
    setUltimaMenstruacao(valor);
    if (ovulacaoAuto) setOvulacaoManual(calcularOvulacao(valor, duracaoCiclo));
  }

  function aplicarCiclo(valor: number) {
    setDuracaoCiclo(valor);
    if (ovulacaoAuto) {
      setOvulacaoManual(calcularOvulacao(ultimaMenstruacao, valor));
    }
  }

  function irProximo() {
    setErro(null);
    if (passo === 1) {
      if (!ultimaMenstruacao || !nascimento) {
        setErro("Preencha as duas datas para continuar.");
        return;
      }
      if (ultimaMenstruacao > hoje) {
        setErro("A última menstruação não pode estar no futuro.");
        return;
      }
      if (nascimento > hoje || nascimento >= ultimaMenstruacao) {
        setErro("Confira sua data de nascimento: ela precisa ser anterior à última menstruação.");
        return;
      }
    }

    tocarClique();
    setPasso((atual) => Math.min(3, atual + 1));
  }

  function voltar() {
    tocarClique();
    setErro(null);
    setPasso((atual) => Math.max(1, atual - 1));
  }

  async function finalizar(evento: FormEvent) {
    evento.preventDefault();
    setErro(null);
    setCarregando(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setErro("Sua sessão expirou. Entre novamente para salvar o perfil.");
        window.setTimeout(() => navigate("/login"), 1200);
        return;
      }

      const ovulacao = ovulacaoAuto ? ovulacaoCalculada : ovulacaoManual;

      const { error } = await supabase.from("perfis_ciclo").upsert({
        id: user.id,
        data_ultima_menstruacao: ultimaMenstruacao,
        data_nascimento: nascimento,
        duracao_ciclo: duracaoCiclo,
        duracao_fluxo: duracaoFluxo,
        volume_fluxo: volumeFluxo || null,
        data_ovulacao: ovulacao || null,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      registrarCiclo(user.id, {
        inicio: ultimaMenstruacao,
        fim: null,
        duracaoCiclo,
        registradoEm: new Date().toISOString(),
      });

      mostrar("Perfil criado! Vamos ver seu ciclo.");
      window.setTimeout(() => navigate("/home"), 500);
    } catch (error) {
      const texto =
        error instanceof Error ? error.message : "Erro desconhecido.";
      setErro(`Não foi possível salvar: ${texto}`);
      setCarregando(false);
    }
  }

  const titulos = [
    {
      tag: "onboarding",
      titulo: (
        <>
          Primeiro,
          <br />
          <span className="accent">o básico</span>.
        </>
      ),
      desc: "Duas datas para começar a calcular suas previsões.",
    },
    {
      tag: "passo 2 de 3",
      titulo: (
        <>
          Agora,
          <br />
          <span className="accent">seu ciclo</span>.
        </>
      ),
      desc: "Se não souber de cabeça, pode deixar no padrão e ajustar depois.",
    },
    {
      tag: "passo 3 de 3",
      titulo: (
        <>
          Quase lá,
          <br />
          <span className="accent">detalhes</span>.
        </>
      ),
      desc: "Tudo aqui é opcional — dá para mudar em Configurações.",
    },
  ];

  const atual = titulos[passo - 1];

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-5 pt-[calc(18px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))]">
      <div className="flex items-center justify-between gap-3">
        <Brand to="/" />
        <Tag plain>{passo}/3</Tag>
      </div>

      <header className="mt-8 flex flex-col gap-3">
        <Tag>{atual.tag}</Tag>
        <h1 className="h1">{atual.titulo}</h1>
        <p className="lead">{atual.desc}</p>
        <ProgressBar
          value={(passo / 3) * 100}
          label={`Passo ${passo} de 3`}
          className="mt-1"
        />
      </header>

      <form onSubmit={finalizar} className="mt-6 flex flex-1 flex-col gap-4">
        <div className="card flex flex-1 flex-col gap-5 animate-rise">
          {passo === 1 && (
            <>
              <Field
                label="Último dia de menstruação"
                hint="O primeiro dia em que a sua última menstruação começou."
              >
                <input
                  type="date"
                  className="input input-date"
                  value={ultimaMenstruacao}
                  max={hoje}
                  onChange={(evento) =>
                    aplicarUltimaMenstruacao(evento.target.value)
                  }
                  aria-label="Data da última menstruação"
                  required
                />
              </Field>

              <button
                type="button"
                onClick={() => aplicarUltimaMenstruacao(hoje)}
                className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--brand-text)] underline decoration-2 underline-offset-4"
              >
                Não lembro a data exata — usar hoje como referência
              </button>

              <Field label="Data de nascimento" hint="Para acompanhar seu ciclo por idade.">
                <input
                  type="date"
                  className="input input-date"
                  value={nascimento}
                  max={hoje}
                  onChange={(evento) => setNascimento(evento.target.value)}
                  aria-label="Data de nascimento"
                  required
                />
              </Field>

              <Alert tone="info">
                O Pixelin usa essas datas para estimar menstruação, janela
                fértil e ovulação.
              </Alert>
            </>
          )}

          {passo === 2 && (
            <>
              <Contador
                rotulo="Duração do ciclo"
                valor={duracaoCiclo}
                onChange={aplicarCiclo}
                minimo={14}
                maximo={60}
                unidade="dias"
              />
              <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
                Conte do primeiro dia de uma menstruação até o primeiro dia da
                próxima. O padrão é 28 dias.
              </p>

              <Field label="Volume do fluxo" optional>
                <div className="flex flex-wrap gap-2">
                  {VOLUMES.map((volume) => (
                    <Chip
                      key={volume.valor}
                      active={volumeFluxo === volume.valor}
                      onClick={() =>
                        setVolumeFluxo((atualVolume) =>
                          atualVolume === volume.valor ? "" : volume.valor
                        )
                      }
                      icon={<Drop size={17} weight="bold" aria-hidden="true" />}
                    >
                      {volume.rotulo}
                    </Chip>
                  ))}
                </div>
              </Field>
            </>
          )}

          {passo === 3 && (
            <>
              <Contador
                rotulo="Duração da menstruação"
                valor={duracaoFluxo}
                onChange={setDuracaoFluxo}
                minimo={1}
                maximo={14}
                unidade="dias"
              />

              <div className="card-inner">
                <div className="toggle-row">
                  <div>
                    <p className="toggle-row-title">
                      Calcular ovulação automaticamente
                    </p>
                    <p className="toggle-row-desc">
                      {ovulacaoAuto
                        ? ovulacaoCalculada
                          ? `Estimativa: ${new Date(
                              `${ovulacaoCalculada}T12:00:00`
                            ).toLocaleDateString("pt-BR")}`
                          : "Vamos calcular com base no seu ciclo."
                        : "Você escolhe a data manualmente."}
                    </p>
                  </div>
                  <Toggle
                    checked={ovulacaoAuto}
                    onChange={(valor) => {
                      setOvulacaoAuto(valor);
                      if (valor) {
                        setOvulacaoManual(
                          calcularOvulacao(ultimaMenstruacao, duracaoCiclo)
                        );
                      }
                    }}
                    label="Calcular ovulação automaticamente"
                  />
                </div>
              </div>

              {!ovulacaoAuto && (
                <Field
                  label="Data da ovulação"
                  hint="Escolha uma data dentro do ciclo atual, se souber."
                >
                  <input
                    type="date"
                    className="input input-date"
                    value={ovulacaoManual}
                    min={ovulacaoMinima}
                    max={ovulacaoMaxima}
                    onChange={(evento) =>
                      setOvulacaoManual(evento.target.value)
                    }
                    aria-label="Data da ovulação"
                  />
                </Field>
              )}

              <Alert tone="info" title="Tudo pronto!">
                Você pode ajustar ciclo, fluxo e ovulação depois, em
                Configurações.
              </Alert>
            </>
          )}

          {erro && <Alert tone="danger">{erro}</Alert>}
        </div>

        <div className="mt-1 flex flex-col gap-3">
          {passo < 3 ? (
            <PillButton
              type="button"
              block
              onClick={irProximo}
              icon={<ArrowRight size={18} weight="bold" aria-hidden="true" />}
            >
              Próximo
            </PillButton>
          ) : (
            <PillButton
              type="submit"
              block
              disabled={carregando}
              icon={<Check size={18} weight="bold" aria-hidden="true" />}
            >
              {carregando ? "Salvando..." : "Finalizar"}
            </PillButton>
          )}

          {passo > 1 && (
            <PillButton
              type="button"
              block
              variant="secondary"
              onClick={voltar}
              icon={<ArrowLeft size={18} weight="bold" aria-hidden="true" />}
            >
              Voltar
            </PillButton>
          )}
        </div>

        <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-xs text-[var(--ink-soft)]">
          <CalendarBlank size={14} weight="bold" aria-hidden="true" />
          As previsões são estimativas, não diagnóstico.
          <Sparkle size={12} weight="fill" aria-hidden="true" />
        </p>
      </form>
    </main>
  );
}
