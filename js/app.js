import { sincronizarDados, verificarSuporte, obterInfoArmazenamento } from './db.js';

let DATA = null;
const URL_DADOS = 'database/dados-unificados.json';

async function carregarDados() {
  const dados = await sincronizarDados(URL_DADOS);
  return dados;
}

const $ = (id) => document.getElementById(id);

window.go = (path) => { location.hash = path; };
const go = window.go;

const catPorId = (id) => DATA.categorias.find(c => c.id === id);
const saberPorSlug = (slug) => DATA.saberes.find(s => s.slug === slug || s.id === slug);
const saberPorId = (id) => DATA.saberes.find(s => s.id === id);

function initRouter() {
  window.addEventListener('hashchange', rotear);
  rotear();
}

function rotear() {
  const hash = location.hash.slice(1) || '';
  const main = $('main-content');
  if (!main || !DATA) return;

  main.style.opacity = '0';
  main.style.transform = 'translateY(8px)';
  setTimeout(() => {
    if (!hash || hash === '') renderIndex(main);
    else if (hash === 'biblioteca') renderBiblioteca(main);
    else if (hash.startsWith('saber/')) renderSaber(main, hash.replace('saber/', ''));
    else if (hash.startsWith('categoria/')) renderCategoria(main, parseInt(hash.replace('categoria/', '')));
    else if (hash.startsWith('busca/')) renderBusca(main, decodeURIComponent(hash.replace('busca/', '')));
    else render404(main);
    main.style.opacity = '1';
    main.style.transform = 'translateY(0)';
  }, 180);
}

function formatDuration(min) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h${m}` : `${h}h`;
}

function nivelIcon(n) {
  return { iniciante: '🌱', intermediario: '🌿', avancado: '🔥' }[n] || '';
}

function readingTime(s) {
  let text = (s.conteudo?.definicao || '') + ' ';
  for (const v of Object.values(s.conteudo || {})) {
    if (typeof v === 'string') text += v + ' ';
    else if (Array.isArray(v)) {
      for (const i of v) {
        if (typeof i === 'string') text += i + ' ';
        else if (typeof i === 'object') text += Object.values(i).join(' ') + ' ';
      }
    } else if (typeof v === 'object') {
      text += Object.values(v).join(' ') + ' ';
    }
  }
  if (s.citacoes) text += s.citacoes.join(' ');
  const words = text.trim().split(/\s+/).length;
  const min = Math.ceil(words / 200);
  return Math.max(1, min);
}

function renderCard(s) {
  const cat = catPorId(s.categoria_id);
  const cor = cat?.cor || '#fff';
  const rt = formatDuration(readingTime(s));
  return `<div class="wiki-card" style="border-left:3px solid ${cor}">
    <div onclick="go('saber/${s.slug}')" class="wiki-card-body">
      <h3>${s.titulo}</h3>
      <div class="meta">${nivelIcon(s.nivel)} ${s.nivel} · ${formatDuration(s.duracao)}${s.fonte ? ` · ${s.fonte}` : ''}</div>
      <p>${s.descricao}</p>
      <div class="tags">${s.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
    </div>
    <button class="btn-read" onclick="go('saber/${s.slug}')">📖 Ler${rt ? ` ${rt}` : ''}</button>
  </div>`;
}

function renderIndex(container) {
  const midia = (DATA.midia.audios?.length || 0) + (DATA.midia.videos?.length || 0);
  let html = `<section class="hero">
    <h1>Saberes de Coração</h1>
    <p>"O verdadeiro conhecimento deve ser passado de coração, com boa vontade, em empatia ativa, elevando o campo."</p>
    <div class="hero-stats">
      <div class="hero-stat"><div class="hero-stat-num">${DATA.saberes.length}</div><div class="hero-stat-label">Saberes</div></div>
      <div class="hero-stat"><div class="hero-stat-num">${DATA.praticas.length}</div><div class="hero-stat-label">Práticas</div></div>
      <div class="hero-stat"><div class="hero-stat-num">${DATA.categorias.length}</div><div class="hero-stat-label">Pilares</div></div>
      <div class="hero-stat"><div class="hero-stat-num">${midia}</div><div class="hero-stat-label">Multimídia</div></div>
    </div>
  </section>
  <div class="search-box">
    <input type="text" id="sInput" placeholder="Buscar saberes... (/ para buscar)" onkeyup="if(event.key==='Enter'&&this.value.trim())go('busca/'+encodeURIComponent(this.value.trim()))">
    <button class="btn-icon" onclick="go('biblioteca')">📚 Ver Todos</button>
  </div>`;

  for (const cat of DATA.categorias) {
    const sab = DATA.saberes.filter(s => s.categoria_id === cat.id);
    if (!sab.length) continue;
    html += `<div class="category-section">
      <div class="category-header">
        <div class="category-dot" style="background:${cat.cor}"></div>
        <h2>${cat.nome}</h2>
        <span style="color:var(--text-dim);font-size:.82rem">${sab.length} saberes</span>
      </div>
      <div class="cards-grid">${sab.map(renderCard).join('')}</div>
    </div>`;
  }
  container.innerHTML = html;
  updateProgress();
}

function renderBiblioteca(container) {
  container.innerHTML = `<div class="breadcrumbs"><a href="#" onclick="go('');return false">Início</a> <span>· 📚 Biblioteca</span></div>
  <h1 style="margin-bottom:1rem">Biblioteca Completa</h1>
  <div class="search-box"><input type="text" placeholder="Filtrar... (/ para buscar)" onkeyup="if(event.key==='Enter'&&this.value.trim())go('busca/'+encodeURIComponent(this.value.trim()))"></div>
  <div class="cards-grid">${DATA.saberes.map(renderCard).join('')}</div>`;
  updateProgress();
}

function renderSaber(container, slug) {
  const s = saberPorSlug(slug);
  if (!s) return render404(container);
  const cat = catPorId(s.categoria_id);

  const cats = DATA.categorias;
  const sabNaCat = DATA.saberes.filter(x => x.categoria_id === s.categoria_id);
  const idx = sabNaCat.findIndex(x => x.id === s.id);
  const ant = idx > 0 ? sabNaCat[idx - 1] : null;
  const prox = idx < sabNaCat.length - 1 ? sabNaCat[idx + 1] : null;

  let html = `<div class="breadcrumbs">
    <a href="#" onclick="go('');return false">Início</a>
    <span>·</span>
    <a href="#" onclick="go('categoria/${cat.id}');return false" style="color:${cat?.cor};font-weight:600">${cat?.nome || ''}</a>
    <span>· ${s.titulo}</span>
  </div>
  <div class="wiki-layout">
    <aside class="sidebar">
      <div class="sidebar-section">
        <h3>Informações</h3>
        <ul>
          <li><strong>Nível:</strong> ${nivelIcon(s.nivel)} ${s.nivel}</li>
          <li><strong>Duração:</strong> ${formatDuration(s.duracao)}</li>
          <li><strong>Leitura:</strong> ${formatDuration(readingTime(s))}</li>
          <li><strong>Fonte:</strong> ${s.fonte || '—'}</li>
          <li><strong>Licença:</strong> ${s.licenca || 'Livre'}</li>
        </ul>
      </div>
      <div class="sidebar-section">
        <h3>Tags</h3>
        <div class="tags" style="display:flex;flex-wrap:wrap;gap:.25rem">${s.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      </div>
      ${s.conexoes?.length ? `<div class="sidebar-section"><h3>🗝️ Conexões</h3><ul>${
        s.conexoes.map(c => {
          const conn = saberPorId(c);
          return conn ? `<li><a href="#" onclick="go('saber/${conn.slug}');return false" style="display:flex;align-items:center;gap:.3rem"><span style="color:${(catPorId(conn.categoria_id)||{}).cor||'#888'};font-size:.7rem">●</span> ${conn.titulo}</a></li>` : '';
        }).join('')
      }</ul></div>` : ''}
      <div class="sidebar-section">
        <h3>Navegação</h3>
        <ul>
          <li><a href="#" onclick="go('');return false">← Início</a></li>
          <li><a href="#" onclick="go('categoria/${cat.id}');return false">← ${cat?.nome || ''}</a></li>
        </ul>
      </div>
    </aside>
    <article class="article" id="article-content">
      <h1>${s.titulo}</h1>
      <div class="subtitle">${s.descricao}</div>`;

  html += renderConteudo(s, cat);

  // Category navigation
  html += `<div class="cat-nav">`;
  if (ant) html += `<a href="#" onclick="go('saber/${ant.slug}');return false">← ${ant.titulo}</a>`;
  else html += `<span></span>`;
  if (prox) html += `<a href="#" onclick="go('saber/${prox.slug}');return false">${prox.titulo} →</a>`;
  else html += `<span></span>`;
  html += `</div>`;

  html += `</article></div>`;
  container.innerHTML = html;
  updateProgress();
  generateTOC();
}

function renderConteudo(s, cat) {
  let html = '';
  const c = s.conteudo;
  if (!c) return html;

  if (c.definicao) html += `<p>${c.definicao}</p>`;

  // 'convergencias' fica fora daqui: tem bloco próprio mais abaixo (evita render duplicado com <li> vazias)
  const camposLista = ['principios', 'chakras', 'conceitos', 'fatores', 'mecanismos', 'textos', 'aplicacoes', 'parabolas', 'ensinamentos_chave', 'personagens', 'misterios', 'caracteristicas', 'desafios', 'correntes', 'perspectivas', 'dimensoes', 'itens', 'mundos', 'sintese', 'beneficios', 'aspectos_incômodos', 'mitos_desmistificados'];
  for (const campo of camposLista) {
    const items = c[campo];
    if (!items || !items.length) continue;
    const nome = campo.charAt(0).toUpperCase() + campo.slice(1).replace(/_/g, ' ');
    html += `<h2 id="${campo}">${nome}</h2><ul>`;
    for (const item of items) {
      if (typeof item === 'string') { html += `<li>${item}</li>`; continue; }
      const titulo = item.nome || item.termo || item.titulo || item.num || item.mito || item.fator || item.topico || item.etapa || '';
      const desc = item.desc || item.def || item.descricao || item.ensino || item.texto || item.sentido || item.instrucoes || item.verdade || item.mito || '';
      const extra = item.frase ? `<br><em>"${item.frase}"</em>` : '';
      html += `<li><strong>${titulo}</strong>${extra ? extra : ''}${desc ? ` — ${desc}` : ''}</li>`;
    }
    html += `</ul>`;
  }

  const infos = {
    'alquimia_interior': { tit: '🧪 A Grande Obra (Alquimia Interior)', items: c.alquimia_interior?.operacoes, p: c.alquimia_interior },
    'mapa_exoterico_esoterico': { tit: '🗺️ Mapas de Conhecimento', items: c.mapa_exoterico_esoterico },
    'tres_filtros': { tit: '🔍 Os Três Filtros da Percepção', items: c.tres_filtros },
    'filtros_da_percepcao': { tit: '🔍 Filtros da Percepção', items: c.filtros_da_percepcao },
    'ciencia_moderna': { tit: '🔬 Ciência Moderna', items: c.ciencia_moderna },
    'nag_hammadi': { tit: '📜 Biblioteca de Nag Hammadi', items: c.nag_hammadi?.textos, extra: c.nag_hammadi?.descricao ? `<p>${c.nag_hammadi.descricao}</p>` : '' },
    'tool_musica': { tit: '🎵 Música como Filosofia', desc: c.tool_musica?.analise, cit: c.tool_musica?.citacao },
    'conexao_heartmath': { tit: '❤️ Conexão HeartMath', desc: c.conexao_heartmath?.descricao, pratica: c.conexao_heartmath?.pratica },
    'ferramentas_praticas': { tit: '🛠️ Ferramentas Práticas', items: c.ferramentas_praticas },
    'dicotomia': { tit: '⚖️ SER vs. TER', items: c.dicotomia },
    'estrutura_cosmica': { tit: '🌌 Estrutura Cósmica', items: Object.entries(c.estrutura_cosmica || {}).map(([k, v]) => ({ nome: k, desc: v })) },
  };
  for (const [key, info] of Object.entries(infos)) {
    if (!info.items && !info.desc) continue;
    html += `<div class="info-box${key === 'ciencia_moderna' ? ' blue' : ''}"><h3>${info.tit}</h3>`;
    if (info.extra) html += info.extra;
    if (info.desc) html += `<p>${info.desc}</p>`;
    if (info.cit) html += `<blockquote>${info.cit}</blockquote>`;
    if (info.pratica) html += `<p><strong>Prática:</strong> ${info.pratica}</p>`;
    if (info.items) {
      html += `<ul>`;
      for (const item of info.items) {
        const titulo = item.nome || item.etapa || item.topico || item.tema || item.polo || item.termo || '';
        const desc = item.desc || item.descricao || item.ensinamento || item.pratica || item.operações || item.caracteristicas?.join(', ') || '';
        if (typeof item === 'string') { html += `<li>${item}</li>`; continue; }
        html += `<li><strong>${titulo}</strong>${desc ? ` — ${desc}` : ''}</li>`;
        if (item.frase) html += `<br><em>"${item.frase}"</em>`;
      }
      html += `</ul>`;
    }
    html += `</div>`;
  }

  if (c.praticas_diarias) {
    html += `<h2>🧘 Práticas Diárias</h2>`;
    for (const p of c.praticas_diarias) {
      html += `<div class="practice-card"><h4>${p.nome}</h4><p>${p.desc}</p></div>`;
    }
  }

  if (c.citacoes?.length) {
    html += `<h2>💬 Citações</h2>`;
    for (const cit of c.citacoes) html += `<blockquote>${cit}</blockquote>`;
  }

  if (c.instrucoes_passos) {
    html += `<h2>📋 Passos</h2><p>${c.instrucoes_passos.replace(/\n/g, '<br>')}</p>`;
  }

  if (c.praticas_originais) {
    html += `<div class="info-box"><h3>📜 Práticas Originais</h3><p>${c.praticas_originais}</p></div>`;
  }

  if (c.convergencias?.length) {
    html += `<h2>🔗 Convergências</h2><ul>`;
    for (const item of c.convergencias) html += `<li>${item}</li>`;
    html += `</ul>`;
  }

  for (const campo of ['insight', 'dado', 'analogia', 'aviso', 'if_no_meaning']) {
    if (c[campo]) {
      if (campo === 'if_no_meaning') {
        html += `<h2>${c[campo].titulo || ''}</h2><p>${c[campo].reflexao || ''}</p>`;
        if (c[campo].citacao) html += `<blockquote>${c[campo].citacao}</blockquote>`;
      } else {
        html += `<div class="info-box amber"><p><strong>${campo === 'insight' ? '💡' : campo === 'aviso' ? '⚠️' : '🔬'} </strong>${c[campo]}</p></div>`;
      }
    }
  }

  const knownKeys = new Set([...camposLista, ...Object.keys(infos), 'definicao', 'praticas_diarias', 'citacoes', 'instrucoes_passos', 'praticas_originais', 'convergencias', 'insight', 'dado', 'analogia', 'aviso', 'if_no_meaning']);
  for (const key of Object.keys(c)) {
    if (knownKeys.has(key) || !c[key]) continue;
    const val = c[key];
    if (Array.isArray(val)) {
      html += `<div class="info-box"><h3>📌 ${key.replace(/_/g, ' ')}</h3><ul>`;
      for (const item of val) {
        if (typeof item === 'string') { html += `<li>${item}</li>`; continue; }
        const tit = item.nome || item.tema || item.fator || item.titulo || item.topico || '';
        const desc = item.desc || item.descricao || item.ensinamento || item.ensino || item.pratica || item.operacoes || item.objetivo || '';
        html += `<li>${tit ? `<strong>${tit}</strong>` : ''}${tit && desc ? ' — ' : ''}${desc}</li>`;
        if (item.instrucoes) html += `<br><em>${item.instrucoes}</em>`;
      }
      html += `</ul></div>`;
    } else if (typeof val === 'string') {
      html += `<div class="info-box amber"><p><strong>📌 ${key.replace(/_/g, ' ')}:</strong> ${val}</p></div>`;
    } else if (typeof val === 'object') {
      const entries = Object.entries(val).map(([k, v]) => v).filter(Boolean);
      if (entries.length) {
        html += `<div class="info-box"><h3>📌 ${key.replace(/_/g, ' ')}</h3>${entries.map(e => `<p>${e}</p>`).join('')}</div>`;
      }
    }
  }

  if (s.conexoes?.length) {
    html += `<div class="connections"><strong>Conexões:</strong>`;
    for (const cid of s.conexoes) {
      const conn = saberPorId(cid);
      if (conn) html += `<a href="#" onclick="go('saber/${conn.slug}');return false" class="connection-link">${conn.titulo}</a>`;
    }
    html += `</div>`;
  }

  return html;
}

function renderCategoria(container, id) {
  const cat = catPorId(id);
  if (!cat) return render404(container);
  const sab = DATA.saberes.filter(s => s.categoria_id === id);
  container.innerHTML = `
    <div class="breadcrumbs"><a href="#" onclick="go('');return false">Início</a> <span>·</span> <span style="color:${cat.cor};font-weight:600">${cat.nome}</span></div>
    <div style="border-left:3px solid ${cat.cor};padding-left:1rem;margin-bottom:1.5rem">
      <h1 style="margin-bottom:.3rem">${cat.nome}</h1>
      <p style="color:var(--text-dim)">${cat.descricao}</p>
    </div>
    <div class="cards-grid">${sab.map(renderCard).join('')}</div>`;
  updateProgress();
}

function renderBusca(container, q) {
  const ql = q.toLowerCase();
  const res = DATA.saberes.filter(s =>
    s.titulo.toLowerCase().includes(ql) ||
    s.descricao.toLowerCase().includes(ql) ||
    s.tags.some(t => t.toLowerCase().includes(ql))
  );

  function highlight(text) {
    const idx = text.toLowerCase().indexOf(ql);
    if (idx === -1) return text;
    return text.slice(0, idx) + '<mark>' + text.slice(idx, idx + q.length) + '</mark>' + text.slice(idx + q.length);
  }

  container.innerHTML = `
    <div class="breadcrumbs"><a href="#" onclick="go('');return false">Início</a> <span>· Busca: "${q}"</span></div>
    <h1 style="margin-bottom:1rem">Resultados para "${q}"</h1>
    <p style="color:var(--text-dim);margin-bottom:1.5rem">${res.length} encontrados</p>
    ${res.length ? `<div class="cards-grid">${res.map(s => {
      const cat = catPorId(s.categoria_id);
      return `<div class="wiki-card" onclick="go('saber/${s.slug}')" style="border-left:3px solid ${cat?.cor || '#fff'}">
        <h3>${highlight(s.titulo)}</h3>
        <div class="meta">${nivelIcon(s.nivel)} ${s.nivel}</div>
        <p>${highlight(s.descricao)}</p>
      </div>`;
    }).join('')}</div>` : '<p style="color:var(--text-dim);text-align:center;padding:2rem">Nenhum resultado.</p>'}`;
  updateProgress();
}

function render404(container) {
  container.innerHTML = `<div class="not-found"><h1>404</h1><p>Saber não encontrado.</p><a href="#" onclick="go('');return false" class="btn-icon" style="display:inline-flex;margin-top:1rem">← Voltar ao início</a></div>`;
  updateProgress();
}

function updateProgress() {
  const bar = document.getElementById('reading-progress') || (() => {
    const b = document.createElement('div'); b.id = 'reading-progress';
    document.body.prepend(b); return b;
  })();
  const update = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = docHeight > 0 ? Math.min(scrollTop / docHeight * 100, 100) + '%' : '0%';
  };
  window.addEventListener('scroll', update);
  update();
}

function generateTOC() {
  const article = document.getElementById('article-content');
  if (!article) return;
  const headings = article.querySelectorAll('h2');
  if (headings.length < 2) return;
  const toc = document.createElement('div');
  toc.className = 'toc';
  toc.innerHTML = '<h3>📑 Nesta página</h3><ul>' +
    Array.from(headings).map(h => {
      const id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      h.id = id;
      return `<li><a href="#${id}">${h.textContent}</a></li>`;
    }).join('') + '</ul>';
  article.insertBefore(toc, article.querySelector('h1').nextElementSibling.nextElementSibling || null);
}

/* Keyboard shortcuts */
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.key === '/') {
    e.preventDefault();
    const inp = document.querySelector('.search-box input');
    if (inp) { inp.focus(); inp.select(); }
    else go('biblioteca');
  }
});

document.addEventListener('DOMContentLoaded', async () => {
  const main = $('main-content');
  if (main) main.innerHTML = '<div class="loading"></div>';

  const suportaOffline = verificarSuporte();
  console.log('[App] IndexedDB suportado?', suportaOffline);

  try {
    DATA = await carregarDados();
  } catch (erro) {
    console.error('[App] Erro fatal ao carregar dados:', erro);
  }

  if (!DATA) {
    if (main) {
      main.innerHTML = `
        <div class="not-found">
          <h1>😕 Sem Conexão</h1>
          <p>Não foi possível carregar os saberes.</p>
          <p style="color:var(--text-dim);font-size:.85rem">Verifique sua conexão com a internet e tente novamente.</p>
          <button onclick="location.reload()" class="btn-icon" style="display:inline-flex;margin-top:1rem">🔄 Tentar novamente</button>
        </div>`;
    }
    return;
  }

  initRouter();

  window.addEventListener('dadosAtualizados', (evento) => {
    console.log('[App] Dados atualizados em segundo plano!');
    DATA = evento.detail;
    const hashAtual = location.hash;
    if (hashAtual) { rotear(); }
    else { if (main) renderIndex(main); }
  });
});
