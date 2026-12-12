import { useEffect, useId, useRef } from "react";
import type {
  ButtonHTMLAttributes,
  CSSProperties,
  ReactNode,
} from "react";
import {
  CheckCircle,
  Info,
  Sparkle,
  WarningCircle,
  X,
} from "phosphor-react";
import { ICONES, type NomeIcone } from "../lib/icones";

/* ==========================================================================
   Componentes visuais base do redesign.
   ========================================================================== */

type Variante = "primary" | "secondary";

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variante;
  size?: "md" | "sm";
  block?: boolean;
  icon?: ReactNode;
}

export function PillButton({
  variant = "primary",
  size = "md",
  block = false,
  icon,
  className = "",
  children,
  type = "button",
  ...props
}: PillButtonProps) {
  const classes = [
    "btn",
    `btn-${variant}`,
    size === "sm" ? "btn-sm" : "",
    block ? "btn-block" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...props}>
      {icon}
      {children}
    </button>
  );
}

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  tone?: "brand" | "ink";
  icon?: ReactNode;
}

export function Chip({
  active = false,
  tone = "brand",
  icon,
  className = "",
  children,
  type = "button",
  ...props
}: ChipProps) {
  return (
    <button
      type={type}
      className={`chip ${tone === "ink" ? "chip-ink" : ""} ${className}`}
      aria-pressed={active}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}

interface TagProps {
  children: ReactNode;
  tone?: "light" | "dark" | "lime" | "lilac";
  plain?: boolean;
  className?: string;
}

export function Tag({
  children,
  tone = "light",
  plain = false,
  className = "",
}: TagProps) {
  const toneClass =
    tone === "dark"
      ? "tag-dark"
      : tone === "lime"
        ? "tag-lime"
        : tone === "lilac"
          ? "tag-lilac"
          : "";

  return (
    <span
      className={`tag ${toneClass} ${plain ? "tag-plain" : ""} ${className}`}
    >
      {children}
    </span>
  );
}

export function Sticker({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={`sticker ${className}`}>{children}</span>;
}

export function ProgressBar({
  value,
  label,
  className = "",
}: {
  value: number;
  label?: string;
  className?: string;
}) {
  const valor = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={`progress ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={valor}
      aria-label={label ?? "Progresso"}
    >
      <div className="progress-fill" style={{ width: `${valor}%` }} />
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (valor: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="toggle"
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-knob" aria-hidden="true" />
    </button>
  );
}

export function Field({
  label,
  optional = false,
  hint,
  children,
}: {
  label: string;
  optional?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <div className="field-label">
        <span>{label}</span>
        {optional && (
          <span
            className="tag tag-lime tag-plain"
            style={{
              padding: "3px 7px",
              fontSize: "8px",
              boxShadow: "none",
              transform: "none",
            }}
          >
            opcional
          </span>
        )}
      </div>
      {children}
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

type TomAlerta = "info" | "success" | "warn" | "danger";

export function Alert({
  tone = "info",
  title,
  children,
}: {
  tone?: TomAlerta;
  title?: string;
  children: ReactNode;
}) {
  const Icone =
    tone === "danger" || tone === "warn"
      ? WarningCircle
      : tone === "success"
        ? CheckCircle
        : Info;

  return (
    <div
      className={`alert alert-${tone}`}
      role={tone === "danger" ? "alert" : "status"}
    >
      <Icone size={20} weight="bold" aria-hidden="true" />
      <div>
        {title && <strong style={{ display: "block" }}>{title}</strong>}
        {children}
      </div>
    </div>
  );
}

export function PageHeader({
  tag,
  title,
  description,
}: {
  tag?: string;
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <header className="page-head animate-rise">
      {tag && <Tag>{tag}</Tag>}
      <h1 className="h1">{title}</h1>
      {description && <p className="lead">{description}</p>}
    </header>
  );
}

export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="h4">{children}</h2>
      {action}
    </div>
  );
}

export function Cover({
  pattern,
  className = "",
}: {
  pattern: string;
  className?: string;
}) {
  return (
    <div className={`cover ${pattern} ${className}`} aria-hidden="true" />
  );
}

export function PixelIcon({
  nome,
  size = 20,
  adaptavel = false,
  className = "",
}: {
  nome: NomeIcone;
  size?: number;
  adaptavel?: boolean;
  className?: string;
}) {
  return (
    <img
      src={ICONES[nome]}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`pixel-icon ${
        adaptavel ? "pixel-icon-adaptive" : ""
      } ${className}`}
      style={{ width: size, height: size }}
      draggable={false}
      decoding="async"
    />
  );
}

type TomIcone = "brand" | "soft" | "lime" | "lilac" | "orange";

export function IconCircle({
  children,
  tone = "brand",
  className = "",
}: {
  children: ReactNode;
  tone?: TomIcone;
  className?: string;
}) {
  const tons: Record<TomIcone, string> = {
    brand: "icon-circle-brand",
    soft: "icon-circle-soft",
    lime: "icon-circle-lime",
    lilac: "icon-circle-lilac",
    orange: "icon-circle-orange",
  };
  return (
    <span className={`icon-circle ${tons[tone]} ${className}`}>{children}</span>
  );
}

export function Scallop({
  cor = "var(--cream)",
  className = "",
}: {
  cor?: string;
  className?: string;
}) {
  return (
    <div
      className={`scallop ${className}`}
      style={{ "--scallop": cor } as CSSProperties}
      aria-hidden="true"
    />
  );
}

export function Marquee({
  itens,
  className = "",
}: {
  itens: string[];
  className?: string;
}) {
  const grupo = (chave: string, oculto: boolean) => (
    <div className="marquee-group" key={chave} aria-hidden={oculto}>
      {itens.map((item, indice) => (
        <span className="marquee-item" key={`${chave}-${indice}`}>
          {item}
          <Sparkle size={11} weight="fill" aria-hidden="true" />
        </span>
      ))}
    </div>
  );

  return (
    <div className={`marquee ${className}`} aria-label="Pixelin, do seu jeito">
      <div className="marquee-track">
        {grupo("a", false)}
        {grupo("b", true)}
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const tituloId = useId();
  const cartaoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const focoAnterior =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const cartao = cartaoRef.current;

    const focaveis = () =>
      Array.from(
        cartao?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        ) ?? []
      ).filter((elemento) => !elemento.hasAttribute("disabled"));

    if (cartao && !cartao.contains(document.activeElement)) {
      const primeiro = focaveis()[0];
      (primeiro ?? cartao).focus();
    }

    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        onClose();
        return;
      }

      if (evento.key !== "Tab") return;

      const itens = focaveis();
      if (itens.length === 0) {
        evento.preventDefault();
        cartao?.focus();
        return;
      }

      const primeiro = itens[0];
      const ultimo = itens[itens.length - 1];

      if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primeiro.focus();
      }
    };

    document.addEventListener("keydown", aoTeclar);
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflowAnterior;
      focoAnterior?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) onClose();
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        ref={cartaoRef}
        tabIndex={-1}
      >
        <div className="modal-head">
          <h2 className="h3" id={tituloId}>
            {title}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>
        {children}
        {footer && <div className="mt-5">{footer}</div>}
      </div>
    </div>
  );
}

export function PageLoading({
  mensagem = "Buscando seu ciclo...",
}: {
  mensagem?: string;
}) {
  return (
    <div
      className="flex min-h-[65dvh] flex-col items-center justify-center gap-5 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="brand-mark" style={{ width: 58, height: 58 }}>
        <Sparkle size={32} weight="fill" aria-hidden="true" />
      </div>
      <p className="h4">{mensagem}</p>
      <ProgressBar value={62} className="w-40" label="Carregando" />
    </div>
  );
}

export function StatBar({
  label,
  percent,
  valor,
  active = false,
}: {
  label: string;
  percent: number;
  valor: string;
  active?: boolean;
}) {
  const pct = Math.max(8, Math.min(100, Math.round(percent)));
  return (
    <div className="stat-row">
      <span className="stat-label">{label}</span>
      <div
        className="stat-track"
        role="img"
        aria-label={`${label}: ${valor}`}
      >
        <div
          className={`stat-fill ${active ? "is-active" : ""}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="stat-value">{valor}</span>
    </div>
  );
}
