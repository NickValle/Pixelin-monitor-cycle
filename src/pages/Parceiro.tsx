import { useState } from "react";
import {
  Copy,
  ShareNetwork,
  Sparkle,
} from "phosphor-react";
import { AppShell } from "../components/AppShell";
import {
  Alert,
  Cover,
  IconCircle,
  PageHeader,
  PageLoading,
  PillButton,
  PixelIcon,
  SectionTitle,
  Tag,
  Toggle,
} from "../components/ui";
import { usePerfil } from "../lib/usePerfil";
import { useToast } from "../lib/toast";
import {
  calcularCiclo,
  formatarDataCurta,
  textoDias,
} from "../lib/ciclo";

const SUGESTOES = {
  menstrual:
    "Pode ser um dia de mais descanso. Pergunte como a pessoa está e ofereça presença sem pressa.",
  folicular:
    "A energia tende a subir. Um convite leve para sair ou fazer algo junto pode cair bem.",
  ovulatoria:
    "Janela fértil. Respeite o ritmo da pessoa e conversem sobre o que faz sentido para vocês.",
  lutea:
    "Humor e energia podem oscilar. Carinho, paciência e espaço também são formas de cuidado.",
} as const;

export default function Parceiro() {
  const { perfil, carregando } = usePerfil();
  const { mostrar } = useToast();
  const [incluirFertil, setIncluirFertil] = useState(true);

  if (carregando || !perfil) {
    return (
      <AppShell>
        <PageLoading />
      </AppShell>
    );
  }

  const dados = calcularCiclo(perfil);
  const inicioFertil = dados.emPeriodoFertil
    ? dados.inicioFertilAtual
    : dados.inicioProximoFertil;
  const fimFertil = dados.emPeriodoFertil
    ? dados.fimFertilAtual
    : dados.fimProximoFertil;
  const proximaTexto = dados.emAtraso
    ? `atrasada há ${dados.diasEmAtraso} dias`
    : dados.diasParaProxima === 0
      ? "hoje"
      : textoDias(dados.diasParaProxima);

  const linhasResumo = [
    "Pixelin — meu ciclo hoje",
    `Fase: ${dados.infoFase.titulo}`,
    `Dia do ciclo: ${dados.diaCiclo} de ${dados.ciclo}`,
    `Próxima menstruação: ${formatarDataCurta(dados.proximaMenstruacao)} (${proximaTexto})`,
    ...(incluirFertil
      ? [
          `Janela fértil: ${formatarDataCurta(inicioFertil)} a ${formatarDataCurta(fimFertil)}${dados.emPeriodoFertil ? " (agora)" : ""}`,
        ]
      : []),
    "",
    "As previsões são estimativas e não substituem orientação médica.",
  ];

  const resumo = linhasResumo.join("\n");
  const podeCompartilhar =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function copiar() {
    try {
      await navigator.clipboard.writeText(resumo);
      mostrar("Resumo copiado! Cole onde quiser.");
    } catch {
      mostrar("Não deu para copiar automaticamente. Selecione o texto abaixo.");
    }
  }

  async function compartilhar() {
    try {
      await navigator.share({
        title: "Pixelin — meu ciclo",
        text: resumo,
      });
    } catch {
      /* pessoa cancelou o compartilhamento */
    }
  }

  return (
    <AppShell>
      <PageHeader
        tag="modo parceiro"
        title={
          <>
            Seu ciclo,
            <br />
            <span className="accent">compartilhado</span>.
          </>
        }
        description="Um resumo para dividir com quem você quiser. Nada é enviado automaticamente."
      />

      <section className="card card-flush animate-rise delay-1" aria-label="Resumo do ciclo para compartilhar">
        <div className="relative">
          <Cover pattern={dados.infoFase.pattern} />
          <span className="absolute right-3 top-3">
            <Tag tone="lime">hoje</Tag>
          </span>
        </div>
        <div className="card-body">
          <div className="flex flex-wrap items-center gap-2">
            <Tag tone="lilac" plain>
              fase {dados.infoFase.titulo.toLowerCase()}
            </Tag>
            <span className="text-xs font-semibold text-[var(--ink-soft)]">
              dia {dados.diaCiclo} de {dados.ciclo}
            </span>
          </div>

          <h2 className="h3 mt-3">
            Um recado para a sua <span className="accent">parceria</span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
            {SUGESTOES[dados.fase]}
          </p>

          <div className="card-inner mt-4">
            <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-[var(--cream-line)] py-2.5">
              <span className="text-sm text-[var(--ink-soft)]">Hoje</span>
              <strong className="text-sm">{dados.infoFase.titulo}</strong>
            </div>
            <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-[var(--cream-line)] py-2.5">
              <span className="text-sm text-[var(--ink-soft)]">
                Próxima menstruação
              </span>
              <strong className="text-right text-sm">
                {formatarDataCurta(dados.proximaMenstruacao)}
                <span className="block text-xs font-semibold text-[var(--ink-soft)]">
                  {proximaTexto}
                </span>
              </strong>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-sm text-[var(--ink-soft)]">
                Janela fértil
              </span>
              <strong className="text-right text-sm">
                {formatarDataCurta(inicioFertil)} a{" "}
                {formatarDataCurta(fimFertil)}
                {dados.emPeriodoFertil && (
                  <span className="block text-xs font-semibold text-[var(--brand-text)]">
                    agora
                  </span>
                )}
              </strong>
            </div>
          </div>

          <div className="card-footer">
            <strong>Como te ajuda:</strong> você compartilha o que fizer
            sentido, do jeito que fizer sentido.
          </div>
        </div>
      </section>

      <Alert tone="info" title="Nada sai daqui sem você">
        O resumo só é copiado ou compartilhado quando você toca no botão. O
        Pixelin não envia nada sozinho.
      </Alert>

      <section className="card animate-rise delay-2" aria-labelledby="resumo-copiar">
        <SectionTitle>
          <span id="resumo-copiar">Resumo para copiar</span>
        </SectionTitle>

        <div className="mt-3 flex items-start gap-3">
          <IconCircle tone="soft">
            <PixelIcon nome="coracao" size={20} />
          </IconCircle>
          <div className="min-w-0 flex-1">
            <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
              É este texto que vai para a área de transferência:
            </p>
          </div>
        </div>

        <pre
          className="card-inner mt-3 whitespace-pre-wrap break-words text-[13px] leading-relaxed"
          style={{ fontFamily: "var(--font-body)" }}
        >
          {resumo}
        </pre>

        <div className="card-inner mt-3">
          <div className="toggle-row">
            <div>
              <p className="toggle-row-title">Incluir janela fértil</p>
              <p className="toggle-row-desc">
                Se desligar, o resumo fala só da menstruação.
              </p>
            </div>
            <Toggle
              checked={incluirFertil}
              onChange={setIncluirFertil}
              label="Incluir janela fértil no resumo"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <PillButton
            block
            onClick={copiar}
            icon={<Copy size={18} weight="bold" aria-hidden="true" />}
          >
            Copiar resumo
          </PillButton>
          {podeCompartilhar && (
            <PillButton
              block
              variant="secondary"
              onClick={compartilhar}
              icon={<ShareNetwork size={18} weight="bold" aria-hidden="true" />}
            >
              Compartilhar
            </PillButton>
          )}
        </div>

        <div className="card-footer">
          <strong>Dica:</strong> combine com a pessoa o que cada um quer saber.
          Compartilhar não é obrigação.
        </div>
      </section>

      <section className="card animate-rise delay-3" aria-labelledby="parceiro-como">
        <div className="flex items-start gap-3">
          <IconCircle tone="lime">
            <PixelIcon nome="starHappy" size={20} />
          </IconCircle>
          <div>
            <h2 className="h4" id="parceiro-como">
              Cuidado também é conversa
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-soft)]">
              O modo parceiro não é vigilância: é uma forma de dividir o que
              você escolher. Perguntar como a pessoa está vale mais do que
              qualquer previsão.
            </p>
          </div>
        </div>

        <div className="card-footer">
          <strong>As previsões são estimativas.</strong> Não use este resumo
          como método contraceptivo nem como diagnóstico.
        </div>
      </section>

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[var(--ink-soft)]">
        <Sparkle size={12} weight="fill" aria-hidden="true" />
        Compartilhe no seu tempo, do seu jeito.
      </p>
    </AppShell>
  );
}
