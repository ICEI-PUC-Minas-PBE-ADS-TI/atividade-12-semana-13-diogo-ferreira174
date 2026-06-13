const API_URL = 'http://localhost:3000';
let allItems = [];

async function fetchItems() {
  try {
    const res = await fetch(`${API_URL}/produtos`);
    if (!res.ok) throw new Error('Erro ao buscar produtos');
    const data = await res.json();
    return data;
  } catch (err) {
    console.error(err);
    return [];
  }
}

function createCard(item) {
  const card = document.createElement('article');
  card.className = 'card';

  const img = document.createElement('img');
  img.src = item.imagem || 'https://via.placeholder.com/400x250?text=sem+imagem';
  img.alt = item.titulo || '';

  const body = document.createElement('div');
  body.className = 'card-body';

  const h3 = document.createElement('h3');
  h3.textContent = item.titulo;
  if (item.destaque) {
    const badge = document.createElement('span');
    badge.className = 'badge-destaque';
    badge.textContent = 'Destaque';
    h3.appendChild(badge);
  }

  // promo badge
  if (item.promo && item.promo.descontoPercent) {
    const pBadge = document.createElement('span');
    pBadge.className = 'promo-badge';
    pBadge.textContent = `${item.promo.descontoPercent}% OFF`;
    h3.appendChild(pBadge);
  }

  const meta = document.createElement('div');
  meta.className = 'meta';

  // brand
  if (item.marca) {
    const brand = document.createElement('span');
    brand.className = 'brand';
    brand.textContent = item.marca;
    meta.appendChild(brand);
  }

  const cat = document.createElement('span');
  cat.className = 'cat-badge';
  cat.textContent = item.categoria;
  meta.appendChild(cat);
  const tagsText = document.createElement('span');
  tagsText.textContent = item.tags ? item.tags.join(', ') : '';
  meta.appendChild(tagsText);

  const p = document.createElement('p');
  p.textContent = item.descricaoCurta;

  const price = document.createElement('div');
  price.className = 'price';
  price.textContent = (typeof item.preco === 'number') ? `R$ ${item.preco.toFixed(2)}` : (item.preco || '—');

  // stock
  const stockEl = document.createElement('div');
  stockEl.className = 'stock';
  if (typeof item.estoque === 'number') {
    stockEl.textContent = item.estoque > 0 ? `Em estoque: ${item.estoque}` : 'Esgotado';
  }

  const a = document.createElement('a');
  a.className = 'btn';
  a.href = `details.html?id=${encodeURIComponent(item.id)}`;
  a.textContent = 'Ver detalhes';

  body.appendChild(h3);
  body.appendChild(meta);
  body.appendChild(p);
  body.appendChild(price);
  body.appendChild(stockEl);
  body.appendChild(a);

  card.appendChild(img);
  card.appendChild(body);

  return card;
}

function renderCards(items) {
  const container = document.getElementById('cards');
  const msg = document.getElementById('mensagem');
  container.innerHTML = '';
  msg.innerHTML = '';

  if (!items || items.length === 0) {
    msg.innerHTML = '<div class="message">Nenhum produto encontrado.</div>';
    return;
  }

  items.forEach(item => {
    const card = createCard(item);
    container.appendChild(card);
  });
}

function applySearch() {
  const q = document.getElementById('search')?.value?.toLowerCase()?.trim() || '';
  if (!q) {
    renderCards(allItems);
    return;
  }
  const filtered = allItems.filter(i => (i.titulo || '').toLowerCase().includes(q) || (i.descricaoCurta||'').toLowerCase().includes(q) || (i.tags||[]).join(' ').toLowerCase().includes(q));
  renderCards(filtered);
}

function applyTheme(theme){
  document.body.classList.toggle('dark', theme === 'dark');
  localStorage.setItem('theme', theme);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function toggleTheme(){
  const next = document.body.classList.contains('dark') ? 'light' : 'dark';
  applyTheme(next);
}

async function init() {
  // Se o arquivo for aberto pelo sistema de arquivos (file://) mostra aviso
  if (location.protocol === 'file:') {
    showServerNotLoaded();
    return;
  }

  try {
    // Buscar produtos e dados relacionados (se o servidor estiver disponível)
    const [items, marcasRes, estoqueRes, promosRes] = await Promise.all([
      fetchItems(),
      fetch(`${API_URL}/marcas`).then(r => r.ok ? r.json() : []),
      fetch(`${API_URL}/estoque`).then(r => r.ok ? r.json() : []),
      fetch(`${API_URL}/promocoes`).then(r => r.ok ? r.json() : [])
    ]);

    const marcaMap = (marcasRes || []).reduce((m,o)=>{m[o.id]=o.nome;return m},{})
    const estoqueMap = (estoqueRes || []).reduce((m,o)=>{m[o.produtoId]=o.quantidade;return m},{})
    const promoMap = {};
    (promosRes || []).forEach(p => { if (p.ativo) promoMap[p.produtoId] = p; });

    allItems = (items || []).map(it => ({
      ...it,
      marca: it.marcaId ? marcaMap[it.marcaId] : undefined,
      estoque: estoqueMap[it.id],
      promo: promoMap[it.id]
    }));

    renderCards(allItems);

    const search = document.getElementById('search');
    if (search) search.addEventListener('input', () => applySearch());

    // aplicar tema salvo
    const saved = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(saved);

    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
  } catch (err) {
    console.error('Erro ao comunicar com JSON Server', err);
    showServerNotLoaded();
    return;
  }
}

function showServerNotLoaded(){
  const container = document.getElementById('cards');
  const msg = document.getElementById('mensagem');
  if (container) container.innerHTML = '';
  if (!msg) return;
  msg.innerHTML = '';
  const svg = `
    <svg xmlns='http://www.w3.org/2000/svg' width='800' height='320' viewBox='0 0 800 320'>
      <rect width='100%' height='100%' fill='#fff5f5'/>
      <text x='50%' y='40%' text-anchor='middle' dominant-baseline='middle' font-family='Poppins, Inter, Arial' font-size='28' fill='#b91c1c'>JSON SERVER NÃO CARREGADO</text>
      <text x='50%' y='60%' text-anchor='middle' dominant-baseline='middle' font-family='Inter, Arial' font-size='16' fill='#7f1d1d'>Inicie o JSON Server em http://localhost:3000 e recarregue a página.</text>
    </svg>
  `;
  const img = document.createElement('img');
  img.alt = 'JSON Server não carregado';
  img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  img.style.maxWidth = '100%';
  img.style.height = 'auto';
  msg.appendChild(img);
}

window.addEventListener('DOMContentLoaded', init);
