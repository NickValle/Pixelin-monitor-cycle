import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Sparkle } from "phosphor-react";
import { Brand } from "./TopBar";
import { Tag } from "./ui";

export function AuthLayout({
  tag,
  titulo,
  descricao,
  children,
  rodape,
}: {
  tag: string;
  titulo: ReactNode;
  descricao: ReactNode;
  children: ReactNode;
  rodape?: ReactNode;
}) {
  return (
    <main className="auth-page">
      <div className="auth-decor auth-decor-1 pattern-checker" aria-hidden="true" />
      <div className="auth-decor auth-decor-2 pattern-greenchecker" aria-hidden="true" />
      <div className="auth-decor auth-decor-3 pattern-hearts" aria-hidden="true" />

      <div className="auth-shell relative z-10">
        <div className="flex items-center justify-between gap-3">
          <Brand to="/" />
          <Link
            to="/"
            className="hidden min-[380px]:flex items-center gap-1.5 text-xs font-bold text-[var(--ink-soft)]"
          >
            <Sparkle size={13} weight="fill" aria-hidden="true" />
            seu ciclo, num olhar
          </Link>
        </div>

        <section className="auth-card animate-rise">
          <div className="mb-4 flex flex-col gap-3">
            <Tag>{tag}</Tag>
            <h1 className="auth-title">{titulo}</h1>
            <p className="lead" style={{ fontSize: 15 }}>
              {descricao}
            </p>
          </div>
          {children}
        </section>

        {rodape && <div className="text-center">{rodape}</div>}
      </div>
    </main>
  );
}
