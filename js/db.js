/*
 * ──────────────────────────────────────────────────────────
 *  📚 BANCO DE DADOS OFFLINE — SABERES DE CORAÇÃO
 * ──────────────────────────────────────────────────────────
 *  TECNOLOGIA: IndexedDB
 *  OBJETIVO:   Armazenar os dados do JSON localmente no navegador
 *              para que o site funcione 100% OFFLINE.
 *
 * ──────────────────────────────────────────────────────────
 *  🧠 CONCEITOS JAVASCRIPT EXPLICADOS:
 * ──────────────────────────────────────────────────────────
 *
 *  1. OBJETOS (Objetos Literais)
 *     { nome: "João", idade: 30 }
 *     É como um "dicionário" de chave → valor.
 *     Usamos objetos para estruturar dados complexos.
 *
 *  2. FUNÇÕES ASSÍNCRONAS (async/await)
 *     async function foo() { await bar(); }
 *     Código que "espera" sem travar a interface.
 *     await pausa a execução até a Promise ser resolvida.
 *
 *  3. PROMISES
 *     Objeto que representa um valor futuro.
 *     Pode estar: pendente, resolvida (fulfilled), rejeitada (rejected).
 *     new Promise((resolve, reject) => { ... })
 *
 *  4. ARROW FUNCTIONS (=>)
 *     const soma = (a, b) => a + b;
 *     Sintaxe concisa para funções.
 *     Não tem seu próprio 'this' (herda do escopo pai).
 *
 *  5. TRY/CATCH (Tratamento de Erros)
 *     try { ... } catch (erro) { ... }
 *     Tenta executar um bloco. Se falhar, captura o erro.
 *
 *  6. EXPORT/IMPORT (Módulos ES6)
 *     export function x() {} / import { x } from './arquivo.js'
 *     Organiza o código em arquivos independentes.
 *     Cada módulo tem seu próprio escopo.
 *
 *  7. CONST / LET
 *     const — valor constante (não pode ser reatribuído)
 *     let — variável que pode mudar
 *     Diferente de var (escopo de função), const/let têm escopo de bloco {}
 *
 *  8. EVENTOS (Event Listeners)
 *     elemento.addEventListener('click', funcao)
 *     Responde a ações do usuário: clique, tecla, mudança de rota...
 */

/*
 * ──────────────────────────────────────────────────────────
 *  🗄️  O QUE É O IndexedDB?
 * ──────────────────────────────────────────────────────────
 *
 *  IndexedDB é um banco de dados NoSQL que fica DENTRO do navegador.
 *  Diferente do localStorage (só guarda strings, ~5MB),
 *  o IndexedDB pode armazenar:
 *    - Objetos JavaScript diretamente (JSON)
 *    - Arquivos (blobs, imagens)
 *    - Texto, números, arrays...
 *    - Até centenas de MB (depende do navegador)
 *
 *  ESTRUTURA:
 *    Banco (Database) → Object Stores (≈ tabelas) → Registros
 *
 *  VANTAGENS PARA OFFLINE:
 *    ✓ Dados persistem mesmo fechando o navegador
 *    ✓ Funciona sem internet
 *    ✓ Consultas rápidas com índices
 *    ✓ Não precisa de servidor
 */

/* ==========================================================
 *  NOME DO BANCO DE DADOS
 * ==========================================================
 *  Este é o nome do nosso banco IndexedDB.
 *  Se você abrir o DevTools (F12) → Application → IndexedDB,
 *  verá "SaberesWikiDB" listado lá.
 */
const DB_NOME = 'SaberesWikiDB';

/* ==========================================================
 *  VERSÃO DO BANCO
 * ==========================================================
 *  Toda vez que mudamos a estrutura do banco (schema),
 *  precisamos AUMENTAR este número.
 *  O navegador dispara um evento 'upgradeneeded' automaticamente.
 */
const DB_VERSAO = 1;

/* ==========================================================
 *  NOME DA "TABELA" (Object Store)
 * ==========================================================
 *  No IndexedDB, os dados são organizados em "Object Stores".
 *  Pense como uma tabela de banco de dados tradicional,
 *  mas que guarda objetos JavaScript diretamente.
 */
const STORE_DADOS = 'dados';

/*
 * ──────────────────────────────────────────────────────────
 *  🔌  abrirConexao() — ABRIR CONEXÃO COM O BANCO
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITO: FUNÇÃO ASSÍNCRONA + PROMISE
 *
 *  async → significa que esta função retorna uma Promise
 *  await → pausa o código até a Promise ser resolvida
 *
 *  Fluxo:
 *    1. indexDB.open(DB_NOME, DB_VERSAO) — abre (ou cria) o banco
 *    2. Se for a primeira vez (ou versão mudou):
 *       → evento 'upgradeneeded' cria o Object Store
 *    3. Retorna a conexão (db) para quem chamou
 *
 *  PROMISE:
 *    O IndexedDB usa eventos antigos (onsuccess, onerror).
 *    Nós "envolvemos" ele em uma Promise moderna para
 *    poder usar async/await (mais limpo e legível).
 *
 *  RESOLVE / REJECT:
 *    resolve(valor) — deu certo, entrega o valor
 *    reject(erro)   — deu errado, entrega o erro
 */
function abrirConexao() {
  return new Promise((resolve, reject) => {

    // IndexedDB: pedido de abertura do banco
    const requisicao = indexedDB.open(DB_NOME, DB_VERSAO);

    /*
     * onupgradeneeded — EXECUTA NA PRIMEIRA VEZ
     * -----------------------------------------
     * Este evento só acontece quando o banco NÃO existe
     * ou quando a versão AUMENTA.
     * Aqui definimos a estrutura do banco.
     */
    requisicao.onupgradeneeded = (evento) => {
      const db = evento.target.result;

      /*
       * Cria o Object Store (≈ tabela).
       * { keyPath: 'id' } → cada registro tem um campo 'id' único
       * autoIncrement: true → se não passar 'id', ele cria automático
       *
       * Dica: No IndexedDB, você NÃO precisa definir colunas fixas
       * como no SQL. Cada registro pode ter campos diferentes!
       */
      const store = db.createObjectStore(STORE_DADOS, {
        keyPath: 'chave',
        autoIncrement: false
      });

      /*
       * Opcional: criar índices para buscar mais rápido.
       * createIndex(nome, campo, { unique: true/false })
       */
      store.createIndex('data_atualizacao', 'atualizadoEm', { unique: false });

      console.log('[DB] Banco criado/atualizado para versão', DB_VERSAO);
    };

    /*
     * onsuccess — CONEXÃO ABERTA COM SUCESSO
     * ---------------------------------------
     * Aqui recebemos o objeto `db` que usaremos para
     * todas as operações (ler, escrever, deletar).
     */
    requisicao.onsuccess = (evento) => {
      const db = evento.target.result;
      console.log('[DB] Conexão aberta com sucesso');
      resolve(db); // 👈 entrega o db para quem chamou
    };

    /*
     * onerror — FALHA NA CONEXÃO
     * ---------------------------
     * Se algo deu errado (ex: quota excedida, navegador não suporta...)
     */
    requisicao.onerror = (evento) => {
      console.error('[DB] Erro ao abrir conexão:', evento.target.error);
      reject(evento.target.error); // 👈 entrega o erro
    };
  });
}

/*
 * ──────────────────────────────────────────────────────────
 *  💾  salvarDados(dados) — SALVAR NO BANCO OFFLINE
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITOS:
 *  - Parâmetros de função: recebemos `dados` como argumento
 *  - async/await: espera a conexão abrir
 *  - Objetos: { chave: ..., valor: ..., atualizadoEm: ... }
 *  - Arrow function: (a, b) => { ... }
 *
 *  IndexedDB funciona com "transações":
 *    transaction(store, 'readwrite') → abre uma transação de escrita
 *    store.put(objeto)              → insere ou atualiza (upsert)
 *
 *  UPSERT = UPDATE + INSERT
 *  Se a chave já existe → atualiza
 *  Se a chave não existe → cria nova
 */
export async function salvarDados(dados) {
  let db = null;

  try {
    // 1. Abre conexão (await = "espere até abrir")
    db = await abrirConexao();

    /*
     * 2. Cria uma TRANSAÇÃO de leitura+escrita
     *    Transações garantem consistência:
     *    - Se algo falha no meio, tudo é desfeito (rollback)
     *    - Outras abas não veem dados pela metade
     */
    const transacao = db.transaction(STORE_DADOS, 'readwrite');
    const store = transacao.objectStore(STORE_DADOS);

    /*
     * 3. Prepara o objeto para salvar
     *    Adicionamos metadados: chave fixa 'wiki_dados' + timestamp
     */
    const registro = {
      chave: 'wiki_dados',        // chave única
      valor: JSON.stringify(dados), // converte objeto → string JSON
      atualizadoEm: new Date().toISOString() // data ISO (ex: 2026-06-14T...)
    };

    // 4. put() = insere ou substitui (upsert)
    const requisicaoPut = store.put(registro);

    /*
     * 5. Envolvemos o resultado em Promise para poder usar await
     *    O IndexedDB usa eventos (onsuccess), mas queremos
     *    usar a sintaxe mais moderna de async/await.
     */
    const resultado = await new Promise((resolve, reject) => {
      requisicaoPut.onsuccess = () => {
        console.log('[DB] Dados salvos offline com sucesso');
        resolve(true);
      };
      requisicaoPut.onerror = (evento) => {
        console.error('[DB] Erro ao salvar:', evento.target.error);
        reject(evento.target.error);
      };
    });

    return resultado;

  } catch (erro) {
    console.error('[DB] Erro em salvarDados:', erro.message);
    return false; // falhou mas não quebra o app

  } finally {
    /*
     * finally() — EXECUTA SEMPRE
     * --------------------------
     * O bloco finally roda tanto se deu certo quanto se deu erro.
     * Aqui fechamos a conexão para liberar memória.
     */
    if (db) db.close();
  }
}

/*
 * ──────────────────────────────────────────────────────────
 *  📖  carregarDadosOffline() — LER DO BANCO OFFLINE
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITOS:
 *  - null (valor nulo / vazio)
 *  - get(chave) → busca UM registro pela chave
 *  - JSON.parse(string) → converte string JSON de volta em objeto
 *
 *  FLUXO:
 *    1. Abre conexão
 *    2. Cria transação SOMENTE LEITURA (readonly)
 *    3. store.get('wiki_dados') → busca o registro salvo
 *    4. Se existe → retorna os dados
 *    5. Se não existe → retorna null
 */
export async function carregarDadosOffline() {
  let db = null;

  try {
    db = await abrirConexao();

    // Transação só de leitura (mais rápida, não trava escrita)
    const transacao = db.transaction(STORE_DADOS, 'readonly');
    const store = transacao.objectStore(STORE_DADOS);

    /*
     * get() — busca por chave
     * Se não encontrar, o resultado é undefined
     */
    const requisicaoGet = store.get('wiki_dados');

    const resultado = await new Promise((resolve, reject) => {
      requisicaoGet.onsuccess = (evento) => {
        /*
         * evento.target.result → contém o registro completo
         * ou undefined se não existir
         */
        const registro = evento.target.result;
        if (registro && registro.valor) {
          /*
           * JSON.parse() — transforma string JSON em objeto JS
           * O inverso de JSON.stringify()
           */
          const dados = JSON.parse(registro.valor);
          resolve(dados);
        } else {
          resolve(null); // não há dados offline ainda
        }
      };
      requisicaoGet.onerror = (evento) => {
        reject(evento.target.error);
      };
    });

    return resultado;

  } catch (erro) {
    console.error('[DB] Erro ao carregar offline:', erro.message);
    return null;

  } finally {
    if (db) db.close();
  }
}

/*
 * ──────────────────────────────────────────────────────────
 *  🗑️  limparDadosOffline() — LIMPAR O BANCO LOCAL
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITO: delete() — remove um registro do banco
 *
 *  Útil quando o usuário quer forçar um recarregamento
 *  dos dados (ex: versão nova do JSON).
 */
export async function limparDadosOffline() {
  let db = null;

  try {
    db = await abrirConexao();
    const transacao = db.transaction(STORE_DADOS, 'readwrite');
    const store = transacao.objectStore(STORE_DADOS);

    const requisicaoDelete = store.delete('wiki_dados');

    await new Promise((resolve, reject) => {
      requisicaoDelete.onsuccess = () => {
        console.log('[DB] Dados offline limpos');
        resolve(true);
      };
      requisicaoDelete.onerror = (evento) => {
        reject(evento.target.error);
      };
    });

    return true;

  } catch (erro) {
    console.error('[DB] Erro ao limpar:', erro.message);
    return false;

  } finally {
    if (db) db.close();
  }
}

/*
 * ──────────────────────────────────────────────────────────
 *  🔄  sincronizarDados() — ESTRATÉGIA OFFLINE-FIRST
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITOS:
 *  - Operador ternário: condição ? valorSeVerdadeiro : valorSeFalso
 *  - Array.includes() — verifica se elemento existe no array
 *  - Objetos navigator — informações sobre o navegador
 *
 *  ESTRATÉGIA "OFFLINE-FIRST":
 *
 *    1. Tenta carregar do IndexedDB (banco local)
 *    2. Mostra na tela IMEDIATAMENTE (se existir)
 *    3. Em paralelo, tenta buscar a versão mais nova da internet
 *    4. Se a versão da internet for mais nova → salva no IndexedDB
 *    5. Se não tiver internet → fica com os dados locais mesmo
 *
 *  Isso garante:
 *    ✓ Primeira exibição é INSTANTÂNEA (dados locais)
 *    ✓ Dados são ATUALIZADOS quando houver internet
 *    ✓ Funciona COMPLETAMENTE OFFLINE
 */
export async function sincronizarDados(urlJson) {
  /*
   * Tenta carregar do IndexedDB primeiro (rápido, offline)
   */
  const dadosLocais = await carregarDadosOffline();

  if (dadosLocais) {
    /*
     * Se temos dados locais, já podemos devolver (exibição rápida)
     * Mas em paralelo, vamos tentar buscar a versão mais nova
     */
    tentarAtualizarEmSegundoPlano(urlJson, dadosLocais);
    return dadosLocais;
  }

  /*
   * Se NÃO temos dados locais, busca da internet
   */
  try {
    const resposta = await fetch(urlJson);
    const dados = await resposta.json();

    // Salva no IndexedDB para uso offline futuro
    await salvarDados(dados);

    return dados;

  } catch (erro) {
    console.error('[DB] Sem dados locais e sem internet:', erro.message);
    return null; // sem dados disponíveis
  }
}

/*
 * ──────────────────────────────────────────────────────────
 *  🔄  tentarAtualizarEmSegundoPlano()
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITO: setTimeout(funcao, 0)
 *  Agenda uma função para rodar "assim que possível"
 *  sem bloquear a interface do usuário.
 *
 *  Usamos isso para buscar atualizações sem travar
 *  a renderização da página.
 */
async function tentarAtualizarEmSegundoPlano(urlJson, dadosExistentes) {
  // Espera um pouco antes de buscar (prioridade: mostrar a página)
  setTimeout(async () => {
    try {
      const resposta = await fetch(urlJson, {
        /*
         * HEADERS — metadados da requisição HTTP
         * Cache-Control: 'no-cache' → força buscar do servidor,
         * não do cache do navegador
         */
        headers: { 'Cache-Control': 'no-cache' }
      });

      if (!resposta.ok) return; // erro de rede, mantém local

      const dadosNovos = await resposta.json();

      /*
       * Compara versões para ver se precisa atualizar
       * Acessando propriedade com encadeamento opcional (?.)
       * dadosNovos?.meta?.versao → se algo for undefined, não quebra
       */
      const versaoAtual = dadosExistentes?.meta?.versao || '0.0';
      const versaoNova = dadosNovos?.meta?.versao || '0.0';

      if (versaoNova !== versaoAtual) {
        console.log(`[DB] Atualizando: v${versaoAtual} → v${versaoNova}`);
        await salvarDados(dadosNovos);

        /*
         * Dispara um evento customizado para o app.js saber
         * que os dados foram atualizados e pode re-renderizar
         */
        window.dispatchEvent(new CustomEvent('dadosAtualizados', {
          detail: dadosNovos
        }));
      }

    } catch (erro) {
      // Sem internet → tranquilo, mantém dados locais
      console.log('[DB] Offline: usando dados locais');
    }
  }, 0); // 0 ms = executa assim que possível
}

/*
 * ──────────────────────────────────────────────────────────
 *  ✅  verificarSuporte() — O NAVEGADOR SUPORTA?
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITO: Operador typeof
 *  typeof variavel → retorna o tipo como string
 *  Ex: typeof 42 → 'number', typeof {} → 'object'
 *
 *  indexedDB é uma propriedade do objeto global window.
 *  Se for 'undefined', o navegador não suporta.
 */
export function verificarSuporte() {
  const suportado = typeof window !== 'undefined' && window.indexedDB;

  if (!suportado) {
    console.warn('[DB] IndexedDB não suportado neste navegador.');
    return false;
  }

  return true;
}

/*
 * ──────────────────────────────────────────────────────────
 *  📊  obterInfoArmazenamento() — INFO SOBRE O BANCO
 * ──────────────────────────────────────────────────────────
 *
 *  CONCEITO: Estrutura de bloco if/else + template literals
 *  Template literal: `texto ${expressão}`
 *  Usa crases (`) e permite inserir variáveis com ${}
 */
export async function obterInfoArmazenamento() {
  try {
    const dados = await carregarDadosOffline();
    if (!dados) {
      return { status: 'vazio', mensagem: 'Nenhum dado salvo offline ainda.' };
    }

    // JSON.stringify com indentação para estimar tamanho
    const tamanhoKB = Math.round(
      new Blob([JSON.stringify(dados)]).size / 1024
    );

    return {
      status: 'ok',
      versao: dados.meta?.versao || 'desconhecida',
      atualizadoEm: dados.meta?.atualizado || 'desconhecida',
      saberes: dados.saberes?.length || 0,
      tamanhoKB: tamanhoKB,
      mensagem: `${dados.saberes?.length || 0} saberes salvos (${tamanhoKB}KB)`
    };

  } catch (erro) {
    return { status: 'erro', mensagem: erro.message };
  }
}
