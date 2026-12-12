# Pixelin 🌸

App de acompanhamento do ciclo menstrual, ovulação e bem-estar, com um visual "doce-brutalista": cartões creme, contornos grossos, sombras sólidas, pílulas coloridas e padrões geométricos.

## Funcionalidades

- Cadastro e login com Supabase.
- Recuperação de senha por e-mail.
- Onboarding em 3 etapas: última menstruação, data de nascimento, duração do ciclo/fluxo, volume e ovulação (automática ou manual). Se não souber a última data, dá para usar hoje como referência e ajustar depois.
- Dashboard com dia do ciclo, fase atual, próximas previsões, progresso e alertas.
- Calendário mensal com menstruação, período fértil, ovulação, previsões e registro de intervalo.
- Registro diário de humor, fluxo, sintomas e nota, salvo neste aparelho.
- Lembretes de menstruação, fertilidade, pílula, água e hábitos, com persistência local.
- Modo parceiro com resumo para copiar ou compartilhar.
- Insights com médias, duração dos ciclos, regularidade e histórico.
- Quatro temas de cor (rosa, amarelo, roxo e azul) e modo claro/escuro, salvos neste aparelho.
- Navegação inferior com ação principal fixa para registrar o dia.

## Ainda não implementado

- Notificações push do sistema. Os lembretes existem como preferências salvas no aparelho e a interface deixa isso claro.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4 (tokens e componentes em `src/index.css`)
- Supabase (auth + tabela `perfis_ciclo`)
- `date-fns`, `phosphor-react` (ícones utilitários) e ícones pixel remotos centralizados em `src/lib/icones.ts`
- Press Start 2P (títulos/navegação) + DM Sans (corpo)

### Banco no Supabase

O app espera a tabela `perfis_ciclo` com uma linha por usuário:

- `id` (uuid, PK, referência a `auth.users.id`)
- `data_ultima_menstruacao` (date)
- `data_nascimento` (date)
- `duracao_ciclo` (int)
- `duracao_fluxo` (int)
- `volume_fluxo` (text, opcional)
- `data_ovulacao` (date, opcional)
- `updated_at` (timestamptz)

Ative RLS com políticas de `select`, `insert` e `update` usando `auth.uid() = id`. O app não registra tentativas de login em uma tabela separada.

## Como rodar

1. Crie um `.env` na raiz com:

   ```env
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```

2. Instale as dependências e rode:

   ```bash
   npm install
   npm run dev
   ```

3. Outros comandos:

   ```bash
   npm run build
   npm run lint
   npx tsc --noEmit -p tsconfig.app.json
   npm run preview
   ```

### Recuperação de senha no Supabase

Em **Authentication → URL Configuration → Redirect URLs**, adicione as URLs usadas nos ambientes que for usar, por exemplo:

```text
http://localhost:5173/questions
http://localhost:5173/redefinir-senha
https://seu-dominio.com/questions
https://seu-dominio.com/redefinir-senha
```

A primeira é usada no link de confirmação de cadastro; a segunda, na recuperação de senha.

### Deploy

- Build: `npm run build`; publique a pasta `dist`.
- Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no ambiente de deploy.
- O app usa `BrowserRouter`: o host precisa de fallback de SPA (servir `index.html` em qualquer rota). Exemplo no Netlify:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## Dados e privacidade

- O perfil do ciclo fica na conta Supabase.
- Humor, sintomas, notas, lembretes e o histórico local de ciclos ficam no `localStorage` do navegador, por usuário.
- O modo parceiro só copia/compartilha quando você toca no botão. Nada é enviado automaticamente.
- O app não mantém um log separado de tentativas de login.

## Aviso

O Pixelin é uma ferramenta de apoio ao autoconhecimento. As previsões são estimativas e não substituem orientação médica nem funcionam como método contraceptivo.
