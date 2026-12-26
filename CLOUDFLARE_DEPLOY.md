# Publicação no Cloudflare Workers (`*.workers.dev`)

Este projeto já está configurado com **`wrangler.jsonc`** e **`worker/index.ts`** para publicar o site interativo no **Cloudflare Workers** com **página de senha no servidor** (todos os arquivos — HTML, JS, CSS e imagens — ficam bloqueados antes do login).

## Opção 1 — Deploy pelo terminal (mais rápido)

1. Instale dependências e faça login na sua conta Cloudflare:
   ```bash
   npm install
   npx wrangler login
   ```
2. Gere o build do site:
   ```bash
   npm run build
   ```
3. Defina a senha de entrada (armazenada com segurança como segredo na Cloudflare):
   ```bash
   npx wrangler secret put SITE_PASSWORD
   ```
   *(Opcional)* Para uma chave de assinatura separada para os cookies de sessão:
   ```bash
   npx wrangler secret put SESSION_SECRET
   ```
4. Publique no endereço `*.workers.dev`:
   ```bash
   npx wrangler deploy
   ```

Ao final, o Wrangler mostrará a URL pública no formato `https://arminius-arquitetura.<seu-subdominio>.workers.dev`.

## Testar a tela de senha localmente

Crie um arquivo `.dev.vars` na raiz (não é enviado ao Git):

```env
SITE_PASSWORD=sua-senha-de-teste
```

E rode:

```bash
npm run cf:dev
```

## Opção 2 — Deploy via GitHub no painel da Cloudflare

1. Envie este projeto para um repositório no GitHub.
2. No painel **Cloudflare Dashboard → Workers & Pages → Create → Import a repository**.
3. Configure:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
4. Em **Settings → Variables and Secrets**, adicione **`SITE_PASSWORD`** como tipo **Secret**.
5. Dispare o deploy e acesse a URL `*.workers.dev`.

## Alterar a senha depois

Basta atualizar o segredo:

```bash
npx wrangler secret put SITE_PASSWORD
```

Todas as sessões antigas são invalidadas automaticamente.
