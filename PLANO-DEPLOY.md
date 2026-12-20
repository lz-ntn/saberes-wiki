# 🚀 Plano de Deploy — Saberes de Coração Wiki
### "Colocar no Ar" — dez/2026

## Estado atual do projeto

- **Site 100% estático**: HTML + CSS + JS vanilla + JSON. Sem backend, sem build, sem dependências.
- **PWA**: Service Worker (cache `v3`, network-first), manifest com ícone SVG.
- **Roteamento por hash** (`#saber/slug`, `#categoria/N`) → não precisa de rewrite no servidor; funciona em qualquer hospedagem estática.
- **Dados**: `database/dados-unificados.json` (~250 KB, carregado pelo SPA) + `database/apocrifos.json` (3,7 MB, 93 textos integrais — carregado **apenas** em `apocrifos.html`).
- **Conteúdo**: 62 saberes + 62 páginas estáticas + biblioteca apócrifa + sitemap (65 URLs) + robots.txt.
- **Repositório**: `github.com/lz-ntn/saberes-wiki` (público, push por SSH como `lz-ntn`).
- **Domínio previsto no sitemap**: `saberes-de-coracao.org`.

## Opções comparadas

| Plataforma | Custo | Fit | Observações |
|---|---|---|---|
| **Render — projeto "Luz"** | grátis (estáticos) | ★★★★★ | Você já mantém **6 serviços estáticos ativos** lá (confirmado HTTP 200 em 20/12/2026), auto-deploy por commit, mesmo padrão já dominado |
| **GitHub Pages** | grátis | ★★★★★ | Já usado no `camino-verdade`; zero configuração; domínio próprio + HTTPS automáticos |
| **Vercel** | grátis (hobby) | ★★★★ | Deploys instantâneos, previews por branch, domínio fácil |
| **Cloudflare Pages** | grátis | ★★★★ | Banda ilimitada, CDN global |
| **Netlify** | grátis | ★★★★ | Similar à Vercel |
| **Railway / Render (web dinâmico)** | pago | ★★ | Só se o wiki virar app com API/banco no futuro (padrão do portal `sabedoria-coracao`) |

## ✅ Recomendação

**Opção A — Render, projeto "Luz" (`prj-d9ilgkfavr4c73b2flng`)**: é o caminho de menor atrito, porque o padrão já existe e funciona (6 serviços de `sabedoria-coracao` ativos com auto-deploy). O wiki vira o 7º serviço.

Passo a passo:
1. Abrir `dashboard.render.com/project/prj-d9ilgkfavr4c73b2flng` → **New +** → **Static Site**
2. Conectar o repositório `lz-ntn/saberes-wiki`
3. Branch: `main` · Build command: *(vazio)* · **Publish directory: `.`** (raiz)
4. Auto-Deploy: `on commit` ✓
5. Ou via blueprint — acrescentar ao `render.yaml` do projeto:
   ```yaml
   - type: web
     name: saberes-wiki
     runtime: static
     repo: https://github.com/lz-ntn/saberes-wiki
     staticPublishPath: .
     autoDeployTrigger: commit
   ```
6. Resultado: `https://saberes-wiki.onrender.com` (nome ajustável)

**Opção B — GitHub Pages** (sem infraestrutura extra):
1. Repo → Settings → Pages → *Deploy from a branch* → `main` / `(root)` → Save
2. Site em `https://lz-ntn.github.io/saberes-wiki/`

**Opção C — Vercel**: `vercel.com/new` → importar `lz-ntn/saberes-wiki` → Framework: *Other* → sem build → output `./` → Deploy.

## 🌐 Domínio próprio (`saberes-de-coracao.org`)

O sitemap já aponta para esse domínio — vale ativar em qualquer uma das opções:

- **GitHub Pages**: Settings → Pages → *Custom domain*: `saberes-de-coracao.org` (o arquivo `CNAME` já está no repositório) + DNS:
  - Registros **A** (apex): `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
  - Registro **CNAME** (www): `lz-ntn.github.io`
  - Marcar *Enforce HTTPS* ✓
- **Vercel/Cloudflare/Render**: seguir o painel (A/CNAME ou nameservers); HTTPS automático.
- Se o domínio final for outro, atualizar `sitemap.xml` + `robots.txt` antes do deploy.

## ✔️ Checklist pós-deploy

- [ ] HTTPS ativo (obrigatório para o Service Worker) — todas as opções dão certificado automático
- [ ] Lighthouse (DevTools → Lighthouse): PWA, Performance, Acessibilidade
- [ ] Teste offline: carregar o site → modo avião → recarregar (SW cache v3)
- [ ] Instalar como app: ícone SVG funciona em desktop/Android; **para iOS** gerar `icons/icon-192.png` e `icons/icon-512.png` (screenshot do SVG no navegador ou gerador de favicon) e acrescentar ao `manifest.json`
- [ ] A cada deploy de conteúdo: subir o `CACHE_NOME` no `sw.js` (v3 → v4) para forçar atualização de quem está offline
- [ ] Google Search Console: submeter o sitemap quando o domínio estiver no ar

## 📦 Notas de performance

- JSON principal ~250 KB → carrega rápido e fica no cache do SW.
- `apocrifos.json` (3,7 MB) só é baixado em `apocrifos.html` e fica cacheado na primeira visita — **não pesa na home** (de propósito fora do pré-cache do SW).
- As 62 páginas estáticas dão fallback sem JavaScript e SEO individual (cada uma com sua meta description).

## 🔮 Se um dia o wiki ganhar backend

Evoluindo para portal com API/banco (como o `sabedoria-coracao`, que roda com Docker/PHP/MySQL), a migração natural é para **web service** no Render ou Railway — o projeto "Luz" já comporta esse padrão (o `caminho-saberes` roda localmente via `docker compose`).
