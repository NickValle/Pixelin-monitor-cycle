# CLAUDE.md

Este arquivo fornece orientações para o Claude Code (claude.ai/code) ao trabalhar com código neste repositório.

## Visão geral do projeto

Pixelin é um app de acompanhamento de ciclo menstrual/ovulação com visual "doce-brutalista" (cartões creme, contornos grossos, sombras sólidas e padrões geométricos). É uma SPA em Vite + React 19 com Supabase como backend de autenticação e perfil do ciclo. Veja [README.md](README.md) para o escopo do produto.

## Comandos

- `npm run dev` — inicia o servidor de desenvolvimento do Vite
- `npm run build` — build de produção sem checagem de tipos (`vite build`)
- `npm run lint` — executa o ESLint no projeto (configuração flat em [eslint.config.js](eslint.config.js))
- `npm run preview` — visualiza o build de produção localmente
- `npx tsc --noEmit -p tsconfig.app.json` — checagem de tipos completa (o `build` não checa tipos)

Não há test runner configurado (sem script de teste, sem framework de teste no `package.json`).

Requer um `.env` com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (consumidos em [src/supabase/supabase.tsx](src/supabase/supabase.tsx)). Opcionalmente `VITE_TURNSTILE_SITE_KEY` para CAPTCHA; veja `.env.example`. Nunca commite `.env`.

## Arquitetura

**Entrada & roteamento**: [index.html](index.html) → [src/main.tsx](src/main.tsx) envolve `<App />` em `BrowserRouter` e nos providers `PreferenciasProvider` e `ToastProvider`. [src/App.tsx](src/App.tsx) é a fonte única de verdade das rotas:

- `/` landing, `/login`, `/register`, `/redefinir-senha`, `/questions` (onboarding)
- `/home` dashboard, `/calendar` calendário, `/registro` diário
- `/saude` saúde e fases, `/graficos` insights e histórico
- `/lembretes`, `/configuracoes`, `/parceiro`

**Backend**: um único cliente Supabase é exportado de [src/supabase/supabase.tsx](src/supabase/supabase.tsx) e usado inline pelas páginas via `usePerfil` e `supabase.auth.*` / `supabase.from(...)`. Tabelas conhecidas:

- `perfis_ciclo` — uma linha por usuário (`id` = id do usuário na autenticação), colunas `data_ultima_menstruacao`, `data_nascimento`, `duracao_ciclo`, `duracao_fluxo`, `volume_fluxo`, `data_ovulacao`, `updated_at`. Preenchida por [src/pages/Questions.tsx](src/pages/Questions.tsx) via `upsert`, atualizada pelo calendário em [src/pages/Calendar.tsx](src/pages/Calendar.tsx) e lida por `usePerfil`.

O app não registra tentativas de login em tabela separada.

**Segurança do banco**: `perfis_ciclo` precisa de RLS habilitada (`alter table ... enable row level security`) e políticas de `select`, `insert` e `update` usando `auth.uid() = id`. Qualquer outra tabela pública (ex.: `usuarios`, `logins`) deve ter RLS ou ser removida — a chave anon vai no bundle do front-end e só é segura com RLS. Os buckets `icons` e `sounds` são públicos para leitura e sem políticas de escrita (somente service role/dashboard altera).

**CAPTCHA (opcional)**: com `VITE_TURNSTILE_SITE_KEY` definido, [src/components/TurnstileWidget.tsx](src/components/TurnstileWidget.tsx) aparece no Login/Register e envia `captchaToken` em `signUp`, `signInWithPassword` e `resetPasswordForEmail`. Requer CAPTCHA (Cloudflare Turnstile) ativo em Supabase Auth → Attack Protection; sem a variável, o fluxo de auth segue normal.

**Fluxo de autenticação**: Registro → `signUp` → `/questions` quando há sessão; se o projeto exigir confirmação de e-mail, o cadastro envia o link com `emailRedirectTo` para `/questions` e orienta a entrar caso o link não abra o onboarding. Login → `signInWithPassword` → `/home` se já existe linha em `perfis_ciclo`, senão `/questions`. Recuperação de senha → `resetPasswordForEmail` em [src/pages/Login.tsx](src/pages/Login.tsx) → link para `/redefinir-senha`, onde `updateUser` define a nova senha. As rotas internas são protegidas por [src/lib/usePerfil.ts](src/lib/usePerfil.ts), que redireciona para `/login` sem sessão e para `/questions` sem perfil. As URLs `/questions` e `/redefinir-senha` precisam estar liberadas em Supabase → Authentication → URL Configuration → Redirect URLs.

**Matemática do ciclo — fonte única**: toda previsão (dia do ciclo, próxima menstruação, janela fértil, ovulação, fase atual e status de um dia do calendário) vive em [src/lib/ciclo.ts](src/lib/ciclo.ts). Use `calcularCiclo()` e `statusDoDia()`; não reimplemente as fórmulas nas páginas. A ovulação manual salva em `data_ovulacao` é usada por `diaDaOvulacaoDoPerfil()` quando representa um dia válido do ciclo (com tolerância para dados automáticos antigos gravados um dia depois).

**Armazenamento local**: os recursos novos não alteram o schema do Supabase. Ficam no `localStorage` por usuário:

- `pixelin:diario:<userId>` — humor, fluxo, sintomas e nota por dia (ver [src/lib/diario.ts](src/lib/diario.ts))
- `pixelin:historico:<userId>` — inícios de menstruação registrados para médias e gráficos (ver [src/lib/historico.ts](src/lib/historico.ts))
- `pixelin:lembretes:<userId>` — todos os toggles, pílula e horários (ver [src/pages/Lembretes.tsx](src/pages/Lembretes.tsx))
- `pixelin:preferencias` — tema, modo claro/escuro e nome de exibição (ver [src/lib/preferencias.ts](src/lib/preferencias.ts))

Utilitários de leitura/escrita tolerantes a falhas em [src/lib/storage.ts](src/lib/storage.ts). Notificações push ainda não existem: os lembretes são preferências salvas e a interface avisa isso.

**Páginas** ([src/pages/](src/pages/)): `InitPage` (landing), `Login`, `Register`, `RedefinirSenha`, `Questions` (onboarding em 3 etapas, pré-preenchido ao editar), `Home` (dashboard), `Calendar` (mensal, com modo de registro por intervalo), `Registro` (diário), `Saude`, `Graficos`, `Lembretes`, `Configuracoes`, `Parceiro`. As páginas gerenciam suas chamadas e estado local diretamente; não há gerenciador de estado global além dos providers de preferências/toast.

**Componentes** ([src/components/](src/components/)):

- Base do design system: [src/components/ui.tsx](src/components/ui.tsx) — `PillButton`, `Chip`, `Tag`, `Sticker`, `ProgressBar`, `Toggle`, `Field`, `Alert`, `PageHeader`, `SectionTitle`, `Cover`, `PixelIcon`, `IconCircle`, `Scallop`, `Marquee`, `Modal`, `PageLoading`, `StatBar`.
- Estrutura: `AppShell`, `TopBar`, `BottomNav`, `AuthLayout`, `SeletorHumor`, `SeletorTema`, `HistoricoCard`, providers.

**Assets & ícones**: a identidade visual depende da fonte **Press Start 2P** (títulos, botões, navegação, números e rótulos) e dos ícones pixel remotos centralizados em [src/lib/icones.ts](src/lib/icones.ts), renderizados por `PixelIcon` (classe `.pixel-icon`; use `adaptavel` em fundos que ficam escuros no modo escuro e `pixel-icon-nav` nos itens inativos da navegação). Não substitua esses ícones/fonte por Phosphor/Poppins sem pedido explícito. O favicon fica em [public/favicon.svg](public/favicon.svg) e o som de clique remoto em [src/lib/som.ts](src/lib/som.ts).

**Estilização**: Tailwind CSS v4 via `@import "tailwindcss"` em [src/index.css](src/index.css), com PostCSS em `postcss.config.cjs`. Os tokens de design são variáveis CSS (`--brand`, `--cream`, `--ink`, `--edge`, `--shadow-hard`, etc.), com temas `[data-theme="rosa|amarelo|roxo|azul"]` e modo escuro `[data-mode="dark"]`. Componentes visuais (`.card`, `.btn`, `.chip`, `.tag`, `.progress`, `.cover`, padrões `.pattern-*`, calendário, navegação) estão definidos em `index.css`. Fontes: **Press Start 2P** (display) e **DM Sans** (corpo), carregadas no `index.html`.

**Tema e modo**: [src/lib/preferencias.ts](src/lib/preferencias.ts) e [src/components/PreferenciasProvider.tsx](src/components/PreferenciasProvider.tsx) aplicam `data-theme`/`data-mode` no `<html>` e persistem em `localStorage`. O `index.html` tem um script inline que aplica as preferências antes do React para evitar flash.

**Acessibilidade**: alvos de toque de 44px nos botões/chips, `aria-pressed` em chips, `role="switch"` nos toggles, `aria-live` no toast/contador, foco visível global, `prefers-reduced-motion` desativa marquee/animações e textos de apoio usam `--ink-soft` com contraste ajustado. Mantenha esses padrões ao adicionar telas.
