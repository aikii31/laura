import InventarioControll from '../Backend-Simulado-JS/services/InventarioControll.js';

const inventario = new InventarioControll();

const loading = document.getElementById('loading');
const productoSection = document.getElementById('productoSection');

const prodNombre = document.getElementById('prodNombre');
const prodCodigo = document.getElementById('prodCodigo');
const prodCategoria = document.getElementById('prodCategoria');
const prodPrecio = document.getElementById('prodPrecio');
const prodStockTag = document.getElementById('prodStockTag');

import { saveMensaje } from './mensajes.js';

const coverImg = document.getElementById('coverImg');
const descGallery = document.getElementById('descGallery');
const emptyMsg = document.getElementById('emptyMsg');

const questionForm = document.getElementById('questionForm');
const qNombre = document.getElementById('qNombre');
const qContacto = document.getElementById('qContacto');
const qMensaje = document.getElementById('qMensaje');
const qCodigo = document.getElementById('qCodigo');
const questionMsg = document.getElementById('questionMsg');


function priceFmt(n) {
  const v = Number(n);
  return new Intl.NumberFormat('es-VE', { style: 'currency', currency: 'USD' }).format(v);
}

function getQueryCodigo() {
  const params = new URLSearchParams(window.location.search);
  return params.get('codigo');
}

function renderGallery(imagenes = []) {
  descGallery.innerHTML = '';
  const list = Array.isArray(imagenes) ? imagenes : [];

  if (!list.length) {
    emptyMsg.style.display = 'block';
    return;
  }

  emptyMsg.style.display = 'none';
  descGallery.innerHTML = list
    .map((src, idx) => {
      const safeAlt = `Imagen ${idx + 1}`;
      return `
        <figure class="gallery-item">
          <img src="${src}" alt="${safeAlt}" loading="lazy" />
        </figure>
      `;
    })
    .join('');
}

(async function init() {
  const codigo = getQueryCodigo();
  if (!codigo) {
    loading.textContent = 'No se encontró código de producto.';
    return;
  }

  const p = inventario.buscarPorCodigo(codigo);
  if (!p) {
    loading.textContent = 'Producto no encontrado.';
    return;
  }

  // Persistencia actual guarda portada como `imagen` y descripciones como `imagenesDescripcion`.
  const raw = JSON.parse(localStorage.getItem('ferretoca_productos_v1') || '[]');
  const stored = raw.find(x => x.codigoProducto === codigo);

  const cover = stored?.imagen || p.imagen || '';
  const descImgs = stored?.imagenesDescripcion || [];

  prodNombre.textContent = p.nombre || '';
  prodCodigo.textContent = `Código: ${p.codigoProducto}`;
  prodCategoria.textContent = String(p.categoria || '').toUpperCase();
  prodPrecio.textContent = priceFmt(p.precio);

  const disponible = Number(p.cantidadStock) > 0;
  prodStockTag.textContent = disponible ? 'Disponible' : 'Sin stock';
  prodStockTag.style.background = disponible ? 'rgba(34,197,94,.14)' : 'rgba(239,68,68,.12)';
  prodStockTag.style.borderColor = disponible ? 'rgba(34,197,94,.25)' : 'rgba(239,68,68,.22)';
  prodStockTag.style.color = disponible ? 'var(--success)' : 'var(--danger)';

  coverImg.src = cover || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=60';

  renderGallery(descImgs);

  // Preparar envío de preguntas
  qCodigo.value = codigo;
  questionForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const mensaje = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      codigoProducto: codigo,
      nombre: (qNombre.value || '').trim(),
      contacto: (qContacto.value || '').trim(),
      mensaje: (qMensaje.value || '').trim(),
      // Precios para que Admin pueda mostrarlos junto al mensaje
      precioVenta: Number(p.precio),
      precioCompra: Number(p.precioCompra ?? null),
      createdAt: new Date().toISOString()
    };

    if (!mensaje.nombre || !mensaje.contacto || !mensaje.mensaje) return;

    saveMensaje(mensaje);
    questionMsg.style.color = 'var(--success)';
    questionMsg.textContent = 'Pregunta enviada. Redirigiendo a Admin...';

    // No redirigir: quedarse en la página de producto
    questionForm.reset();
  });

  loading.style.display = 'none';
  productoSection.style.display = 'block';
})();


