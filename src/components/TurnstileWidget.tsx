import { useEffect, useRef, useState } from "react";
import { TURNSTILE_SITE_KEY } from "../lib/captcha";
const SCRIPT_ID = "cf-turnstile-script";
const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let promessaScript: Promise<void> | null = null;

function carregarTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (promessaScript) return promessaScript;

  promessaScript = new Promise<void>((resolve, reject) => {
    const scriptExistente = document.getElementById(
      SCRIPT_ID
    ) as HTMLScriptElement | null;

    if (scriptExistente) {
      scriptExistente.addEventListener("load", () => resolve(), { once: true });
      scriptExistente.addEventListener(
        "error",
        () => {
          promessaScript = null;
          reject(new Error("Falha ao carregar o Turnstile."));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener(
      "error",
      () => {
        promessaScript = null;
        reject(new Error("Falha ao carregar o Turnstile."));
      },
      { once: true }
    );
    document.head.appendChild(script);
  });

  return promessaScript;
}

export function TurnstileWidget({
  onToken,
}: {
  onToken: (token: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;

    let cancelado = false;
    let widgetId: string | null = null;

    carregarTurnstile()
      .then(() => {
        if (cancelado || !window.turnstile || !containerRef.current) return;

        try {
          widgetId = window.turnstile.render(containerRef.current, {
            sitekey: TURNSTILE_SITE_KEY,
            theme: "auto",
            size: "flexible",
            callback: (token) => {
              if (!cancelado) onToken(token);
            },
            "expired-callback": () => {
              if (!cancelado) onToken("");
            },
            "error-callback": () => {
              if (!cancelado) {
                onToken("");
                setErro(true);
              }
            },
          });
        } catch {
          if (!cancelado) setErro(true);
        }
      })
      .catch(() => {
        if (!cancelado) setErro(true);
      });

    return () => {
      cancelado = true;
      if (widgetId && window.turnstile) {
        window.turnstile.remove(widgetId);
      }
    };
  }, [onToken]);

  if (!TURNSTILE_SITE_KEY) return null;

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        ref={containerRef}
        className="flex min-h-[65px] w-full justify-center"
      />
      {erro && (
        <p
          className="text-center text-xs text-[var(--danger-ink)]"
          role="alert"
        >
          Não foi possível carregar a verificação anti-bot. Recarregue a página.
        </p>
      )}
    </div>
  );
}
