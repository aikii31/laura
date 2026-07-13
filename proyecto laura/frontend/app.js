import CatalogoPublic from '../Backend-Simulado-JS/services/CatalogoPublic.js';

const catalogo = new CatalogoPublic();

const cardsGrid = document.getElementById('cardsGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

function priceFmt(n) {
  const v = Number(n);
  return new Intl.NumberFormat('es-VE', { style: 'currency', currency: 'USD' }).format(v);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"')
    .replaceAll("'", '&#039;');
}

function cardHtml(p) {
  const disponible = Number(p.cantidadStock) > 0;
  const categoria = String(p.categoria || '').toUpperCase();
  const img = p.imagen || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=60';

  return `
    <a class="card card-link" href="producto.html?codigo=${encodeURIComponent(p.codigoProducto)}" aria-label="Ver detalles de ${escapeHtml(p.nombre || '')}">
      <div class="card-media">
        <img src="${img}" alt="${escapeHtml(p.nombre || '')}" loading="lazy" />
        ${disponible ? '<span class="avail">Disponible</span>' : ''}
      </div>
      <div class="card-body">
        <div class="card-cat">${categoria}</div>
        <div class="card-name">${escapeHtml(p.nombre || '')}</div>
        <div class="card-code">${escapeHtml(p.codigoProducto || '')}</div>
        <div class="price">${priceFmt(p.precio)}</div>
      </div>
    </a>
  `;
}

let activeCategoria = 'Todos';
let lastQuery = '';

function render(list) {
  if (!list.length) {
    cardsGrid.innerHTML = `<div class="panel" style="box-shadow:none;">No hay productos con el criterio actual.</div>`;
    return;
  }
  cardsGrid.innerHTML = list.map(cardHtml).join('');
}

function applyFilters() {
  let out = [];
  if (activeCategoria && activeCategoria !== 'Todos') {
    out = catalogo.filtrarPorCategoria(activeCategoria);
  } else {
    out = catalogo.mostrarProductos();
  }

  if (lastQuery) {
    const buscados = out.filter(p => {
      const c = lastQuery.toLowerCase();
      return String(p.nombre || '').toLowerCase().includes(c) || String(p.codigoProducto || '').toLowerCase().includes(c);
    });
    out = buscados;
  }

  render(out);
}

for (const btn of document.querySelectorAll('.chip[data-cat]')) {
  btn.addEventListener('click', () => {
    activeCategoria = btn.dataset.cat;
    searchInput.focus();
    applyFilters();
  });
}

searchBtn.addEventListener('click', () => {
  lastQuery = (searchInput.value || '').trim();
  applyFilters();
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    lastQuery = (searchInput.value || '').trim();
    applyFilters();
  }
});

applyFilters();

