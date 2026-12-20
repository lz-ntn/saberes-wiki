/*
 * ──────────────────────────────────────────────────────────
 *  📡  SERVICE WORKER — SABERES DE CORAÇÃO
 * ──────────────────────────────────────────────────────────
 *
 *  🧠 O QUE É UM SERVICE WORKER?
 *
 *  Um Service Worker é um script JavaScript que o navegador
 *  executa EM SEGUNDO PLANO, separado da página da web.
 *  Ele funciona como um "proxy" entre o navegador e a rede.
 *
 *  🔑 CARACTERÍSTICAS:
 *    ✓ Roda em THREAD SEPARADA (não bloqueia a interface)
 *    ✓ Consegue INTERCEPTAR requisições de rede (fetch)
 *    ✓ Funciona mesmo com o site FECHADO (para notificações push)
 *    ✓ Não tem acesso ao DOM (document, window)
 *    ✓ Só funciona com HTTPS (ou localhost para desenvolvimento)
 *
 *  🎯 PARA QUE SERVE?
 *    - Cache de arquivos (nosso principal uso)
 *    - Funcionamento OFFLINE
 *    - Notificações Push
 *    - Sincronização em segundo plano
 *
 *  🔄 CICLO DE VIDA:
 *    1. INSTALL   → primeira vez que o navegador vê o SW
 *    2. ACTIVATE  → SW ativado, pode limpar caches antigos
 *    3. FETCH     → toda requisição de rede passa por aqui
 */

/*
 * ──────────────────────────────────────────────────────────
 *  🏷️  NOME DO CACHE
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITO: const (constante) + template literal
 *
 *  O Cache API funciona como um dicionário chave-valor.
 *  Cada "cache" é um conjunto de requisições → respostas.
 *  Toda vez que mudamos os arquivos do site, devemos
 *  incrementar CACHE_VERSION para forçar atualização.
 */
const CACHE_NOME = 'saberes-wiki-cache-v3';

/*
 * ──────────────────────────────────────────────────────────
 *  📦  ARQUIVOS PARA CACHER (PRÉ-CACHE)
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITO: Array [] — lista de strings (caminhos de arquivos)
 *
 *  Lista de todos os arquivos que o site precisa para
 *  funcionar offline. Inclui HTML, CSS, JS, JSON.
 *
 *  DICA: Caminhos relativos à raiz do site!
 *
 *  self — No Service Worker, self se refere ao próprio SW
 *  (diferente de window que não existe aqui)
 */
const ARQUIVOS_PRECACHE = [
  '/',
  '/index.html',
  '/wiki.html',
  '/apocrifos.html',
  '/icons/icon.svg',
  '/css/style.css',
  '/js/app.js',
  '/js/db.js',
  '/database/dados-unificados.json',
  '/manifest.json'
];
/* Obs.: database/apocrifos.json (3,7 MB) NÃO vai no pré-cache de propósito —
   o fetch network-first abaixo o cacheia automaticamente na primeira visita. */

/*
 * ──────────────────────────────────────────────────────────
 *  📥  EVENTO 'install' — INSTALAÇÃO DO SW
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITO: addEventListener() + Promises
 *
 *  addEventListener('install', (evento) => { ... })
 *  Escuta o evento de instalação do Service Worker.
 *
 *  evento.waitUntil(Promise) — diz ao navegador:
 *  "espere esta Promise terminar antes de considerar
 *   a instalação concluída"
 *
 *  caches.open(CACHE_NOME) → abre (ou cria) um cache
 *  cache.addAll(lista)     → adiciona vários arquivos de uma vez
 */
self.addEventListener('install', (evento) => {
  console.log('[SW] Instalando Service Worker...');

  evento.waitUntil(
    caches.open(CACHE_NOME)
      .then((cache) => {
        console.log('[SW] Cache aberto, salvando arquivos...');
        return cache.addAll(ARQUIVOS_PRECACHE);
      })
      .then(() => {
        console.log('[SW] Instalação concluída!');
        /*
         * skipWaiting() — força o SW a ser ativado IMEDIATAMENTE
         * sem esperar que todas as abas do site sejam fechadas.
         */
        return self.skipWaiting();
      })
  );
});

/*
 * ──────────────────────────────────────────────────────────
 *  ✅  EVENTO 'activate' — ATIVAÇÃO DO SW
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITO: Array.filter() — filtra elementos de um array
 *
 *  Aqui removemos caches ANTIGOS (de versões anteriores).
 *  Se o cache atual é 'saberes-wiki-cache-v2' e o navegador
 *  ainda tem 'saberes-wiki-cache-v1' — deletamos o v1.
 *
 *  keys() → retorna lista de todos os caches
 *  filter() → mantém só o cache atual
 *  map() → transforma cada item (aplica delete)
 */
self.addEventListener('activate', (evento) => {
  console.log('[SW] Ativando Service Worker...');

  evento.waitUntil(
    caches.keys().then((nomesCaches) => {
      return Promise.all(
        nomesCaches.map((nomeCache) => {
          /*
           * Se o nome do cache NÃO for o atual, deleta
           * !== → operador de "diferente de"
           */
          if (nomeCache !== CACHE_NOME) {
            console.log('[SW] Removendo cache antigo:', nomeCache);
            return caches.delete(nomeCache);
          }
        })
      );
    }).then(() => {
      console.log('[SW] Ativação concluída!');
      /*
       * clients.claim() — faz o SW começar a controlar
       * TODAS as abas abertas IMEDIATAMENTE
       */
      return self.clients.claim();
    })
  );
});

/*
 * ──────────────────────────────────────────────────────────
 *  🌐  EVENTO 'fetch' — INTERCEPTAR REQUISIÇÕES
 * ──────────────────────────────────────────────────────────
 *
 *  🎯 ESTE É O CORAÇÃO DO SERVICE WORKER!
 *
 *  Toda vez que a página faz uma requisição (fetch),
 *  este evento é disparado. Aqui decidimos:
 *
 *  1. Tentar buscar da REDE primeiro
 *  2. Se a rede falhar, usar o CACHE como fallback
 *
 *  ESTRATÉGIA: "NETWORK FIRST, CACHE FALLBACK"
 *  -------------------------------------------------
 *  ✓ Arquivos sempre atualizados quando há internet
 *  ✓ Funciona offline quando não há internet
 *  ✓ O cache é o "plano B" seguro
 *
 *  CONCEITOS USADOS:
 *  - evento.respondWith(resposta) — intercepta e responde
 *  - fetch(requisicao) — faz requisição de rede
 *  - caches.match(requisicao) — busca no cache
 *  - clone() — Response pode ser lida só uma vez, clone() duplica
 *  - catch(erro) — captura falha de rede
 */
self.addEventListener('fetch', (evento) => {
  /*
   * Ignora requisições que não são HTTP(S)
   * (como chrome-extension://, data:, blob:)
   */
  if (!evento.request.url.startsWith('http')) return;

  /*
   * Estratégia: Network First, Cache Fallback
   */
  evento.respondWith(
    fetch(evento.request)
      .then((resposta) => {
        /*
         * Se a resposta é inválida, retorna direto sem cachear
         * !resposta.ok → status não é 200-299
         */
        if (!resposta || !resposta.ok) {
          return resposta;
        }

        /*
         * Clone a resposta (ela será consumida pelo navegador)
         * e guarda a cópia no cache para uso offline futuro
         */
        const respostaClone = resposta.clone();
        caches.open(CACHE_NOME).then((cache) => {
          /*
           * put() — adiciona a requisição + resposta ao cache
           * Isso atualiza o cache com a versão mais nova
           */
          cache.put(evento.request, respostaClone);
        });

        return resposta;

      })
      .catch(() => {
        /*
         * catch() — FALHOU A CONEXÃO DE REDE
         * ----------------------------------
         * Sem internet! Tenta buscar do cache.
         * caches.match() → procura a requisição no cache
         */
        console.log('[SW] Offline: servindo do cache:', evento.request.url);
        return caches.match(evento.request);
      })
  );
});

/*
 * ──────────────────────────────────────────────────────────
 *  📝  EVENTO 'message' — COMUNICAÇÃO COM A PÁGINA
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITO: postMessage() / addEventListener('message')
 *
 *  A página (index.html) pode enviar mensagens para o SW
 *  e o SW pode responder. Isso permite coordenação.
 *
 *  Exemplo: a página pode pedir para o SW atualizar o cache.
 */
self.addEventListener('message', (evento) => {
  if (evento.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

console.log('[SW] Service Worker carregado.');
