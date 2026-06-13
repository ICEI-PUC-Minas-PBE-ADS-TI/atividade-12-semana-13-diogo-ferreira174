const API_URL = 'http://localhost:3000';

function showMessage(text) {
  const container = document.getElementById('conteudo');
  container.innerHTML = `<div class="message">${text}</div>`;
}

async function fetchItem(id) {
  try {
    const res = await fetch(`${API_URL}/produtos/${id}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Erro na requisição');
    const data = await res.json();
    return data;
  } catch (err) {
    console.error(err);
    return null;
  }
}

async function init() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) {
    showMessage('Parâmetro "id" ausente na URL.');
    return;
  }

  const item = await fetchItem(id);
  if (!item) {
    showMessage('Produto não encontrado.');
    return;
  }

  // buscar marca, estoque e promo para este item
  let marcaName = undefined;
  try {
    if (item.marcaId) {
      const r = await fetch(`${API_URL}/marcas/${item.marcaId}`);
      if (r.ok) {
        const m = await r.json();
        marcaName = m.nome;
      }
    }
  } catch(e){console.error(e)}

  let estoqueQty = undefined;
  try {
    const r2 = await fetch(`${API_URL}/estoque?produtoId=${id}`);
    if (r2.ok) {
      const arr = await r2.json();
      if (arr && arr.length) estoqueQty = arr[0].quantidade;
    }
  } catch(e){console.error(e)}

  let promo = undefined;
  try {
    const r3 = await fetch(`${API_URL}/promocoes?produtoId=${id}&ativo=true`);
    if (r3.ok) {
      const parr = await r3.json();
      if (parr && parr.length) promo = parr[0];
    }
  } catch(e){console.error(e)}

  const container = document.getElementById('conteudo');
  container.innerHTML = '';

  const top = document.createElement('div');
  top.className = 'top';

  const img = document.createElement('img');
  img.src = item.imagem || 'https://via.placeholder.com/400x250?text=sem+imagem';
  img.alt = item.titulo;

  const info = document.createElement('div');
  info.className = 'info';

  const h1 = document.createElement('h1');
  h1.textContent = item.titulo;

  const cat = document.createElement('div');
  cat.textContent = item.categoria;

  if (marcaName) {
    const b = document.createElement('div');
    b.className = 'brand';
    b.textContent = `Marca: ${marcaName}`;
    info.appendChild(b);
  }

  const price = document.createElement('div');
  price.className = 'price';
  price.textContent = (typeof item.preco === 'number') ? `R$ ${item.preco.toFixed(2)}` : (item.preco || '—');

  if (typeof estoqueQty === 'number') {
    const s = document.createElement('div');
    s.className = 'stock';
    s.textContent = estoqueQty > 0 ? `Em estoque: ${estoqueQty}` : 'Esgotado';
    info.appendChild(s);
  }

  if (promo) {
    const pb = document.createElement('div');
    pb.className = 'promo-badge';
    pb.textContent = `${promo.descontoPercent}% OFF — ${promo.titulo}`;
    info.appendChild(pb);
  }

  const desc = document.createElement('p');
  desc.textContent = item.descricaoCompleta;

  const tagsWrap = document.createElement('div');
  tagsWrap.className = 'tags';
  if (Array.isArray(item.tags)) {
    item.tags.forEach(t => {
      const chip = document.createElement('span');
      chip.className = 'tag';
      chip.textContent = t;
      tagsWrap.appendChild(chip);
    });
  }

  info.appendChild(h1);
  info.appendChild(cat);
  info.appendChild(price);
  info.appendChild(desc);
  info.appendChild(tagsWrap);

  top.appendChild(img);
  top.appendChild(info);

  container.appendChild(top);
}

window.addEventListener('DOMContentLoaded', init);

// Tema: aplicar/alternar usando localStorage (mesma lógica da Home)
function applyThemeDetail(theme){
  document.body.classList.toggle('dark', theme === 'dark');
  localStorage.setItem('theme', theme);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function toggleThemeDetail(){
  const next = document.body.classList.contains('dark') ? 'light' : 'dark';
  applyThemeDetail(next);
}

// aplicar tema salvo e conectar botão
document.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyThemeDetail(saved);
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleThemeDetail);
});
