# Guia Completo: Comunicação Cliente-Servidor — Modo A

## Para quem é este guia?

Para você que está aprendendo desenvolvimento web e quer entender **como o frontend (navegador) conversa com o backend (servidor)** — sem frameworks, sem mistério, do jeito mais direto possível.

Vamos construir do ZERO um mini wiki que carrega dados de um arquivo JSON, igual ao Saberes de Coração faz.

---

## O que você vai aprender

1. O que é cliente, o que é servidor
2. O que é HTTP e fetch()
3. Como carregar dados de um JSON
4. Como exibir esses dados no HTML
5. Como filtrar, buscar e navegar entre páginas
6. Como transformar isso em um site completo

---

## Mão na massa: Projeto Guiado

### Passo 1: Estrutura de pastas

Crie uma pasta para o projeto:

```
meu-primeiro-wiki/
├── index.html
├── dados.json
└── style.css
```

Só isso. Nada de npm, node_modules, React, Vue ou qualquer coisa. **Apenas 3 arquivos.**

---

### Passo 2: O arquivo de dados (simulando o "servidor")

Crie `dados.json`:

```json
{
  "saberes": [
    {
      "id": "gnose-1",
      "titulo": "O Que é Gnose?",
      "descricao": "Conhecimento direto da natureza divina",
      "nivel": "iniciante",
      "tags": ["gnose", "conhecimento"],
      "conteudo": "Gnose significa conhecimento em grego. É o conhecimento direto e experiencial, não apenas intelectual.",
      "conexoes": ["hermetismo-1"]
    },
    {
      "id": "hermetismo-1",
      "titulo": "Os Sete Princípios",
      "descricao": "As leis fundamentais do universo segundo o Kybalion",
      "nivel": "iniciante",
      "tags": ["hermetismo", "leis"],
      "conteudo": "Mentalismo, Correspondência, Vibração, Polaridade, Ritmo, Causa e Efeito, Gênero.",
      "conexoes": ["gnose-1"]
    },
    {
      "id": "epigenetica-1",
      "titulo": "O Que é Epigenética?",
      "descricao": "A ciência das mudanças na expressão gênica",
      "nivel": "iniciante",
      "tags": ["ciencia", "epigenetica"],
      "conteudo": "Estudo das mudanças na atividade dos genes que não alteram a sequência do DNA.",
      "conexoes": []
    }
  ]
}
```

**Conceito-chave:** Este JSON é seu "banco de dados". Num site real, ele viria de um servidor. Aqui, é um arquivo estático — mesma lógica, zero complicação.

---

### Passo 3: CSS básico

`style.css`:

```css
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: #0d1117;
  color: #e6edf3;
  line-height: 1.6;
  padding: 2rem;
}
h1 { margin-bottom: 1rem; }
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1rem;
}
.card {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 1.25rem;
  cursor: pointer;
  transition: all .2s;
}
.card:hover { border-color: #58a6ff; transform: translateY(-2px); }
.card h3 { font-size: 1.1rem; margin-bottom: .3rem; }
.card p { font-size: .9rem; color: #8b949e; }
.tag {
  display: inline-block;
  padding: .15rem .5rem;
  border-radius: 10px;
  font-size: .75rem;
  background: rgba(88,166,255,.12);
  color: #58a6ff;
  margin-right: .3rem;
}
.detalhes {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 2rem;
  margin-top: 1rem;
}
.voltar { color: #58a6ff; cursor: pointer; margin-bottom: 1rem; display: inline-block; }
```

---

### Passo 4: O HTML — a estrutura da página

`index.html`:

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Meu Primeiro Wiki</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>📚 Meu Primeiro Wiki</h1>

  <!-- Caixa de busca -->
  <input type="text" id="busca" placeholder="Buscar saberes..."
         style="width:100%;padding:.75rem;margin-bottom:1.5rem;border:1px solid #30363d;
                border-radius:6px;background:#161b22;color:#e6edf3;font-size:1rem;">

  <!-- Grid de cards (preenchido pelo JavaScript) -->
  <div id="grid" class="grid"></div>

  <!-- Área de detalhes (aparece ao clicar em um card) -->
  <div id="detalhes" style="display:none;"></div>

  <script src="script.js"></script>
</body>
</html>
```

Veja: HTML puro. Nada escondido. O `div#grid` será preenchido pelo JavaScript.

---

### Passo 5: O JavaScript — a comunicação cliente-servidor

`script.js`:

```javascript
// PASSO A: Buscar os dados do "servidor" (arquivo JSON)
let dados = [];

async function carregarDados() {
  const resposta = await fetch('dados.json');
  dados = await resposta.json();
  renderizarCards(dados.saberes);
}

// PASSO B: Renderizar os cards no HTML
function renderizarCards(saberes) {
  const grid = document.getElementById('grid');

  grid.innerHTML = saberes.map(saber => `
    <div class="card" onclick="mostrarDetalhe('${saber.id}')">
      <h3>${saber.titulo}</h3>
      <p>${saber.descricao}</p>
      <div style="margin-top:.5rem">
        ${saber.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
      </div>
    </div>
  `).join('');
}

// PASSO C: Mostrar detalhes ao clicar
function mostrarDetalhe(id) {
  const saber = dados.saberes.find(s => s.id === id);
  const grid = document.getElementById('grid');
  const detalhes = document.getElementById('detalhes');

  grid.style.display = 'none';
  detalhes.style.display = 'block';

  detalhes.innerHTML = `
    <a class="voltar" onclick="voltar()">← Voltar</a>
    <div class="detalhes">
      <h2>${saber.titulo}</h2>
      <p><strong>Nível:</strong> ${saber.nivel}</p>
      <p>${saber.conteudo}</p>
      ${saber.conexoes.length ? `
        <p><strong>Conexões:</strong>
          ${saber.conexoes.map(c => {
            const conn = dados.saberes.find(s => s.id === c);
            return conn ? `<a href="#" onclick="mostrarDetalhe('${conn.id}');return false" style="color:#58a6ff">${conn.titulo}</a>` : '';
          }).join(' · ')}
        </p>
      ` : ''}
    </div>
  `;
}

function voltar() {
  document.getElementById('grid').style.display = 'grid';
  document.getElementById('detalhes').style.display = 'none';
}

// PASSO D: Busca ao vivo
document.getElementById('busca').addEventListener('input', function() {
  const termo = this.value.toLowerCase();
  const filtrados = dados.saberes.filter(s =>
    s.titulo.toLowerCase().includes(termo) ||
    s.descricao.toLowerCase().includes(termo) ||
    s.tags.some(t => t.toLowerCase().includes(termo))
  );
  renderizarCards(filtrados);
});

// INICIAR: Carregar dados quando a página abrir
carregarDados();
```

---

## Explicação Linha a Linha

### O que é `fetch()`?

```javascript
const resposta = await fetch('dados.json');
dados = await resposta.json();
```

`fetch()` é o JavaScript perguntando: "Servidor, me manda este arquivo". O `await` diz: "Espere a resposta chegar". `resposta.json()` converte o texto recebido em objeto JavaScript.

**Isto é comunicação cliente-servidor.** O cliente (navegador) pediu, o servidor (mesmo que seja seu próprio computador) respondeu.

### Fluxo completo:

```
1. Usuário abre index.html
2. <script src="script.js"> carrega e executa
3. carregarDados() → fetch('dados.json') → servidor envia o JSON
4. dados.saberes é populado (3 itens no exemplo)
5. renderizarCards() desenha os cards no HTML
6. Usuário digita na busca → filtro → renderiza de novo
7. Usuário clica num card → mostrarDetalhe() → exibe conteúdo completo
```

---

## Desafios para você praticar

Agora que você entendeu o fluxo, tente:

1. **Adicionar mais saberes** ao `dados.json`
2. **Adicionar filtro por nível** (botões para "Iniciante", "Avançado")
3. **Fazer os cards terem cores diferentes** por categoria
4. **Adicionar uma página de "Sobre"** com HTML separado
5. **Exportar o JSON de uma API real** como `https://api.exemplo.com/dados`

---

## Como o Saberes de Coração usa isso (seu projeto real)

No seu wiki `Saberes_Wiki/`, o Modo A é exatamente isto — mas em escala maior:

```
Saberes_Wiki/
├── index.html          ← Hub principal
├── database/
│   └── dados-unificados.json  ← 39 saberes, 5 categorias (seu "servidor")
└── js/
    └── app.js          ← fetch() + renderização + busca + navegação
```

O `app.js` faz o mesmo `fetch('database/dados-unificados.json')`, depois renderiza cards, filtra, busca, e ainda gera páginas individuais para cada saber (via hash routing e arquivos estáticos em `wiki/`).

---

## Próximos passos (Modo B — Quando você estiver pronto)

Quando quiser ir além do JSON estático:

- **Modo B (PHP + MySQL):** Os dados ficam num banco de dados real. O `fetch()` chama uma URL como `php/api/saberes.php` que lê do MySQL e retorna JSON. O frontend não muda — só muda de onde vêm os dados.
- **Node.js + Express:** Mesma ideia, mas em JavaScript no servidor.
- **Autenticação:** Adicionar login para usuários poderem marcar progresso.

Mas primeiro: domine o Modo A. Ele já é um site funcional e completo.

---

> "O conhecimento que não se compartilha é como a luz sob o alqueire."
>
> — Saberes de Coração
