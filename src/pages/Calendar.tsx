import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  addMonths,
  differenceInCalendarDays,
  format,
  getDay,
  getDaysInMonth,
  isSameDay,
  startOfMonth,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  CaretLeft,
  CaretRight,
  Check,
  Trash,
} from "phosphor-react";
import { AppShell } from "../components/AppShell";
import {
  Alert,
  Chip,
  PageHeader,
  PageLoading,
  PillButton,
  PixelIcon,
  Tag,
} from "../components/ui";
import { usePerfil } from "../lib/usePerfil";
import { useToast } from "../lib/toast";
import {
  calcularCiclo,
  capitalizar,
  formatarDataCurta,
  formatarISO,
  hojeZerado,
  parseDataISO,
  statusDoDia,
  textoDias,
} from "../lib/ciclo";
import { registrarCiclo } from "../lib/historico";
import { supabase } from "../supabase/supabase";
import { tocarClique } from "../lib/som";

const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export default function Calendar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const modoRegistro = searchParams.get("mode") === "register";
  const { perfil, carregando } = usePerfil();
  const { mostrar } = useToast();

  const [mes, setMes] = useState<Date>(() => startOfMonth(new Date()));
  const [inicio, setInicio] = useState<Date | null>(null);
  const [fim, setFim] = useState<Date | null>(null);
  const [salvando, setSalvando] = useState(false);

  if (carregando || !perfil) {
    return (
      <AppShell>
        <PageLoading />
      </AppShell>
    );
  }

  const dados = calcularCiclo(perfil);
  const perfilAtual = perfil;
  const hoje = hojeZerado();
  const primeiroDia = startOfMonth(mes);
  const totalDias = getDaysInMonth(mes);
  const deslocamento = getDay(primeiroDia);
  const celulasVazias = Array.from({ length: deslocamento }, () => null);
  const diasDoMes = Array.from(
    { length: totalDias },
    (_, indice) =>
      new Date(mes.getFullYear(), mes.getMonth(), indice + 1)
  );
  const resto = (deslocamento + totalDias) % 7;
  const celulasFinais = Array.from(
    { length: resto === 0 ? 0 : 7 - resto },
    () => null
  );

  function mudarMes(delta: number) {
    tocarClique();
    setMes((atual) => startOfMonth(addMonths(atual, delta)));
  }

  function voltarParaHoje() {
    tocarClique();
    setMes(startOfMonth(new Date()));
  }

  function selecionarDia(data: Date) {
    const dia = new Date(data.getFullYear(), data.getMonth(), data.getDate());

    if (dia > hoje) {
      mostrar("Escolha uma data até hoje.");
      return;
    }

    if (!modoRegistro) {
      navigate(`/registro?data=${formatarISO(dia)}`);
      return;
    }

    if (!inicio || fim) {
      setInicio(dia);
      setFim(null);
      return;
    }

    if (dia < inicio) {
      setInicio(dia);
      setFim(inicio);
      return;
    }

    setFim(dia);
  }

  function limparSelecao() {
    setInicio(null);
    setFim(null);
  }

  async function salvarMenstruacao() {
    if (!inicio) {
      mostrar("Escolha o primeiro dia da menstruação.");
      return;
    }

    const ultimaRegistrada = parseDataISO(perfilAtual.data_ultima_menstruacao);
    if (inicio < ultimaRegistrada) {
      mostrar(
        "Essa data é anterior à última menstruação registrada. Escolha a mais recente."
      );
      return;
    }

    setSalvando(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        mostrar("Sua sessão expirou. Entre novamente.");
        navigate("/login");
        return;
      }

      const duracao = fim
        ? differenceInCalendarDays(fim, inicio) + 1
        : dados.fluxo;

      const { error } = await supabase.from("perfis_ciclo").upsert({
        id: user.id,
        data_ultima_menstruacao: formatarISO(inicio),
        duracao_ciclo: dados.ciclo,
        duracao_fluxo: duracao,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      registrarCiclo(user.id, {
        inicio: formatarISO(inicio),
        fim: fim ? formatarISO(fim) : null,
        duracaoCiclo: dados.ciclo,
        registradoEm: new Date().toISOString(),
      });

      mostrar("Menstruação registrada!");
      window.setTimeout(() => navigate("/home"), 500);
    } catch (erro) {
      const texto =
        erro instanceof Error ? erro.message : "Erro desconhecido.";
      mostrar(`Não foi possível salvar: ${texto}`);
      setSalvando(false);
    }
  }

  function textoStatus(data: Date): string {
    const status = statusDoDia(perfilAtual, data);
    const diaHoje = isSameDay(data, new Date());
    const partes: string[] = [];

    if (diaHoje) partes.push("hoje");
    if (status.isMest) {
      partes.push(status.previsto ? "menstruação prevista" : "menstruação");
    } else if (status.isOvulacao) {
      partes.push(status.previsto ? "ovulação prevista" : "ovulação");
    } else if (status.isFertil) {
      partes.push("período fértil");
    }

    return partes.length > 0 ? `, ${partes.join(", ")}` : "";
  }

  return (
    <AppShell>
      <PageHeader
        tag="calendário"
        title={
          <>
            Seu mês,
            <br />
            <span className="accent">num olhar</span>.
          </>
        }
        description={
          modoRegistro
            ? "Toque no primeiro e no último dia da menstruação para registrar."
            : "Toque em qualquer dia para anotar humor, fluxo e sintomas."
        }
      />

      {modoRegistro && (
        <Alert tone="info" title="Registrando menstruação">
          Escolha o primeiro dia e, se quiser, o último. Depois é só salvar.
        </Alert>
      )}

      <section className="card animate-rise delay-1" aria-label="Calendário do ciclo">
        <div className="cal-head flex items-center justify-between gap-2">
          <button
            type="button"
            className="icon-btn"
            onClick={() => mudarMes(-1)}
            aria-label="Mês anterior"
          >
            <CaretLeft size={20} weight="bold" aria-hidden="true" />
          </button>

          <div className="text-center">
            <p
              className="cal-month display"
              style={{ fontSize: 22, lineHeight: 1.1 }}
            >
              {capitalizar(format(mes, "MMMM", { locale: ptBR }))}
            </p>
            <p className="text-xs font-semibold text-[var(--ink-soft)]">
              {format(mes, "yyyy")}
            </p>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={() => mudarMes(1)}
            aria-label="Próximo mês"
          >
            <CaretRight size={20} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {!isSameDay(mes, startOfMonth(new Date())) && (
          <div className="mt-2 flex justify-center">
            <button
              type="button"
              onClick={voltarParaHoje}
              className="inline-flex min-h-11 items-center text-xs font-bold text-[var(--brand-text)] underline decoration-2 underline-offset-4"
            >
              voltar para hoje
            </button>
          </div>
        )}

        <div className="mt-4 grid grid-cols-7 gap-1.5" aria-hidden="true">
          {DIAS_SEMANA.map((dia) => (
            <span className="cal-weekday" key={dia}>
              {dia}
            </span>
          ))}
        </div>

        <div className="cal-grid mt-1.5" role="group" aria-label="Dias do mês">
          {celulasVazias.map((_, indice) => (
            <span key={`vazio-${indice}`} className="cal-day is-empty" />
          ))}

          {diasDoMes.map((data) => {
            const status = statusDoDia(perfil, data);
            const selecionado =
              inicio !== null &&
              (fim
                ? data >= inicio && data <= fim
                : isSameDay(data, inicio));
            const ehHoje = isSameDay(data, new Date());

            const classes = ["cal-day"];
            if (!selecionado) {
              if (status.isMest) classes.push("is-mest");
              if (status.isFertil) classes.push("is-fertil");
              if (status.isOvulacao) classes.push("is-ovulacao");
              if (status.previsto) classes.push("is-predicted");
            }
            if (ehHoje) classes.push("is-today");
            if (selecionado) classes.push("is-selected");

            return (
              <button
                key={formatarISO(data)}
                type="button"
                className={classes.join(" ")}
                aria-label={`${format(data, "d 'de' MMMM 'de' yyyy", {
                  locale: ptBR,
                })}${textoStatus(data)}`}
                aria-pressed={modoRegistro ? selecionado : undefined}
                onClick={() => selecionarDia(data)}
              >
                <span>{data.getDate()}</span>
                {status.isMest ? (
                  <PixelIcon
                    nome="menstruacao"
                    size={13}
                    className="cal-status-icon"
                  />
                ) : status.isOvulacao ? (
                  <PixelIcon
                    nome="ovulacao"
                    size={13}
                    className="cal-status-icon"
                  />
                ) : status.isFertil ? (
                  <PixelIcon
                    nome="fertil"
                    size={13}
                    className="cal-status-icon"
                  />
                ) : null}
              </button>
            );
          })}

          {celulasFinais.map((_, indice) => (
            <span key={`fim-${indice}`} className="cal-day is-empty" />
          ))}
        </div>

        <div className="legend mt-4 border-t-2 border-dashed border-[var(--cream-line)] pt-4">
          <span className="legend-item">
            <span className="legend-icon">
              <PixelIcon nome="menstruacao" size={16} adaptavel />
            </span>
            Menstruação
          </span>
          <span className="legend-item">
            <span className="legend-icon">
              <PixelIcon nome="fertil" size={16} adaptavel />
            </span>
            Fértil
          </span>
          <span className="legend-item">
            <span className="legend-icon">
              <PixelIcon nome="ovulacao" size={16} adaptavel />
            </span>
            Ovulação
          </span>
          <span className="legend-item">
            <span className="legend-dot legend-dot-dashed" aria-hidden="true" />
            Previsto
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Tag tone="lilac" plain>
            fase {dados.infoFase.titulo.toLowerCase()}
          </Tag>
          <span className="text-xs font-semibold text-[var(--ink-soft)]">
            próxima menstruação {dados.emAtraso
              ? `atrasada há ${dados.diasEmAtraso}d`
              : textoDias(dados.diasParaProxima)}
          </span>
        </div>
      </section>

      {modoRegistro ? (
        <>
          <section className="card animate-rise delay-2" aria-label="Seleção da menstruação">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="h4">Sua seleção</p>
                {inicio ? (
                  <p className="mt-1 text-sm leading-relaxed text-[var(--ink-soft)]">
                    Início: <strong>{formatarDataCurta(inicio)}</strong>
                    {fim ? (
                      <>
                        {" "}
                        • Fim: <strong>{formatarDataCurta(fim)}</strong> •{" "}
                        {differenceInCalendarDays(fim, inicio) + 1} dias
                      </>
                    ) : (
                      <> • só o primeiro dia (fluxo padrão: {dados.fluxo} dias)</>
                    )}
                  </p>
                ) : (
                  <p className="mt-1 text-sm leading-relaxed text-[var(--ink-soft)]">
                    Toque num dia do calendário para começar.
                  </p>
                )}
              </div>
              {inicio && (
                <button
                  type="button"
                  className="chip"
                  onClick={limparSelecao}
                  aria-label="Limpar seleção"
                >
                  <Trash size={16} weight="bold" aria-hidden="true" />
                  Limpar
                </button>
              )}
            </div>

            <div className="card-footer">
              <strong>Como te ajuda:</strong> registrando o início, o Pixelin
              recalcula suas próximas previsões.
            </div>
          </section>

          <div className="cta-dock">
            <PillButton
              block
              onClick={salvarMenstruacao}
              disabled={salvando || !inicio}
              icon={<Check size={18} weight="bold" aria-hidden="true" />}
            >
              {salvando ? "Salvando..." : "Salvar menstruação"}
            </PillButton>
          </div>

          <div className="h-20" aria-hidden="true" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Chip
              onClick={() => navigate("/calendar")}
              icon={<PixelIcon nome="calendario" size={16} adaptavel />}
            >
              Só ver o calendário
            </Chip>
            <span className="text-xs text-[var(--ink-soft)]">
              Dá para corrigir depois.
            </span>
          </div>
        </>
      ) : (
        <>
          <PillButton
            block
            onClick={() => {
              tocarClique();
              navigate("/calendar?mode=register");
            }}
            icon={<PixelIcon nome="adicionar" size={16} />}
          >
            Registrar menstruação
          </PillButton>

          <div className="card-footer" style={{ border: 0, marginTop: 0 }}>
            <strong>Como te ajuda:</strong> os dias em rosa são a menstruação;
            lilás é o período fértil; e verde-limão é a ovulação estimada. Dias
            com borda tracejada são previsões.
          </div>
        </>
      )}
    </AppShell>
  );
}
