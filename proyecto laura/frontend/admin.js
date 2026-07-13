import Product from '../Backend-Simulado-JS/models/Product.js';
import InventarioControll from '../Backend-Simulado-JS/services/InventarioControll.js';
import PanelAdministrativ from '../Backend-Simulado-JS/services/PanelAdministrativ.js';
import { readAll, writeAll } from '../Backend-Simulado-JS/services/db.js';
import { loadMensajes, clearMensajes } from './mensajes.js';

const panel = new PanelAdministrativ();
const inventario = new InventarioControll();

const authSection = document.getElementById('authSection');
const adminSection = document.getElementById('adminSection');

const loginForm = document.getElementById('loginForm');
const usuarioEl = document.getElementById('usuario');
const contrasenaEl = document.getElementById('contrasena');
const loginMsg = document.getElementById('loginMsg');

const logoutBtn = document.getElementById('logoutBtn');
const mensajesTabBtn = document.getElementById('mensajesTabBtn');

const mensajesView = document.getElementById('mensajesView');
const inventarioView = document.getElementById('inventarioView');
const mensajesBody = document.getElementById('mensajesBody');
const clearMensajesBtn = document.getElementById('clearMensajesBtn');

const addForm = document.getElementById('addForm');
const addMsg = document.getElementById('addMsg');

const codigoProductoEl = document.getElementById('codigoProducto');
const nombreEl = document.getElementById('nombre');
const categoriaEl = document.getElementById('categoria');
const precioEl = document.getElementById('precio');
const precioCompraEl = document.getElementById('precioCompra');
const cantidadStockEl = document.getElementById('cantidadStock');
const imagenEl = document.getElementById('imagen');
const imagenDescripcionEl = document.getElementById('imagenesDescripcion');


const adminTableBody = document.getElementById('adminTableBody');

function priceFmt(n) {
  const v = Number(n);
  return new Intl.NumberFormat('es-VE', { style: 'currency', currency: 'USD' }).format(v);
}

function showAuth(ok) {
  authSection.style.display = ok ? 'none' : 'block';
  adminSection.style.display = ok ? 'block' : 'none';
}

function setView(view) {
  if (view === 'mensajes') {
    mensajesView.style.display = 'block';
    inventarioView.style.display = 'none';
    renderMensajes();
  } else {
    mensajesView.style.display = 'none';
    inventarioView.style.display = 'block';
  }
}

function ensureAdmin() {
  const ok = panel.cargarSesion();
  showAuth(ok);
  if (ok) {
    renderTable();
    // Navegación desde producto.html?tab=mensajes
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab === 'mensajes') setView('mensajes');
    else setView('inventario');
  }
  return ok;
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const usuario = usuarioEl.value.trim();
  const contrasena = contrasenaEl.value;

  const ok = panel.autenticar(usuario, contrasena);
  if (!ok) {
    loginMsg.textContent = 'Credenciales inválidas.';
    return;
  }

  loginMsg.textContent = '';
  showAuth(true);
  renderTable();
});

mensajesTabBtn.addEventListener('click', () => {
  setView('mensajes');
});

clearMensajesBtn.addEventListener('click', () => {
  if (!confirm('¿Deseas limpiar todos los mensajes?')) return;
  clearMensajes();
  renderMensajes();
});

logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem('ferretoca_admin_session_v1');
  panel.usuarioLogueado = null;
  showAuth(false);
});

async function fileToDataUrl(file) {
  if (!file) return '';
  // Evita bloquear localStorage / el navegador con archivos muy grandes.
  // Ajustable: localStorage suele fallar con strings de varios MB.
  const MAX_BYTES = 450 * 1024; // ~450KB (seguro para localStorage)
  if (file.size > MAX_BYTES) {
    // En lugar de fallar el guardado completo, devolvemos '' para que el producto se guarde sin imagen.
    console.warn(`Imagen demasiado grande: ${Math.round(file.size / 1024)}KB. Se omitirá la imagen (max ${Math.round(MAX_BYTES / 1024)}KB).`);
    return '';
  }

  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

addForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Evita estados "colgados" si falla la lectura/convertir archivos.
  const submitBtn = addForm.querySelector('button[type="submit"], .btn[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;
  addMsg.style.color = 'var(--muted)';
  addMsg.textContent = 'Cargando imágenes y guardando...';

  try {
    // Boleanos de existencia: si los inputs no existen/son null, se evita que FileReader quede colgado.
    if (!imagenEl || !imagenEl.files) {
      console.warn('Input imagen no está disponible');
    }
    if (!imagenDescripcionEl || !imagenDescripcionEl.files) {
      console.warn('Input imagenesDescripcion no está disponible');
    }

    const codigoProducto = codigoProductoEl.value.trim();
    const nombre = nombreEl.value.trim();
    const categoria = categoriaEl.value;
    const precio = Number(precioEl.value);
    const precioCompra = Number(precioCompraEl.value);
    const cantidadStock = Number(cantidadStockEl.value);

    if (!codigoProducto || !nombre) {
      addMsg.textContent = 'Completa el código y nombre.';
      return;
    }

    const imagen = await fileToDataUrl(imagenEl.files?.[0]);

    const imagenDescFiles = Array.from(imagenDescripcionEl.files || []);
    const imagenesDescripcion = [];
    for (const f of imagenDescFiles) {
      imagenesDescripcion.push(await fileToDataUrl(f));
    }

    const p = new Product(codigoProducto, nombre, categoria, precio, cantidadStock);
    // Precio de compra: solo admin (no se muestra al cliente)
    p.precioCompra = precioCompra;
    p.imagen = imagen;
    p.imagenesDescripcion = imagenesDescripcion;

    const ok = inventario.guardarProducto(p);
    addMsg.style.color = ok ? 'var(--success)' : 'var(--danger)';
    if (!ok) {
      addMsg.textContent = 'Ya existe un producto con ese código.';
      return;
    }

    addMsg.textContent = 'Producto guardado correctamente.';
    addForm.reset();
    renderTable();
  } catch (err) {
    console.error('Error guardando producto:', err);
    addMsg.style.color = 'var(--danger)';
    addMsg.textContent = 'Ocurrió un error al guardar. Revisa consola y prueba de nuevo.';
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

function renderTable() {
  const rows = readAll();
  adminTableBody.innerHTML = rows
    .map(p => {
      const stockTxt = Number(p.cantidadStock) > 0
        ? `<span style="color:var(--success);font-weight:800;">${p.cantidadStock}</span>`
        : `<span style="color:var(--danger);font-weight:800;">${p.cantidadStock}</span>`;

      return `
        <tr>
          <td><strong>${p.codigoProducto}</strong></td>
          <td>${p.nombre}</td>
          <td>${p.categoria}</td>
          <td><span style="color:var(--primary);font-weight:900;">${priceFmt(p.precio)}</span></td>
          <td>${stockTxt}</td>
          <td>
            <div class="small-actions">
              <button class="small-btn primary" type="button" data-action="edit" data-codigo="${p.codigoProducto}">Editar</button>

              <button class="small-btn danger" type="button" data-action="del" data-codigo="${p.codigoProducto}">Borrar</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

adminTableBody.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const codigo = btn.dataset.codigo;

  if (action === 'edit') {
    const rows = readAll();
    const p = rows.find(x => x.codigoProducto === codigo);
    if (!p) return alert('No se encontró el producto.');

    const campo = prompt(
      `¿Qué campo deseas editar para ${codigo}?\n` +
      `1) precio (venta)\n` +
      `2) nombre\n` +
      `3) categoria\n` +
      `4) precioCompra\n` +
      `5) cantidadStock (stock)\n\n` +
      `Responde con: 1, 2, 3, 4 o 5`
    );
    if (!campo) return;

    let updated = { ...p };

    if (campo === '1') {
      const nuevo = prompt('Nuevo precio (venta):', String(p.precio ?? '0'));
      if (nuevo === null) return;
      updated.precio = Number(nuevo);
    } else if (campo === '2') {
      const nuevo = prompt('Nuevo nombre:', String(p.nombre ?? ''));
      if (nuevo === null) return;
      updated.nombre = String(nuevo);
    } else if (campo === '3') {
      const nuevo = prompt('Nueva categoría:', String(p.categoria ?? ''));
      if (nuevo === null) return;
      updated.categoria = String(nuevo);
    } else if (campo === '4') {
      const nuevo = prompt('Nuevo precioCompra (admin):', String(p.precioCompra ?? 0));
      if (nuevo === null) return;
      updated.precioCompra = Number(nuevo);
    } else if (campo === '5') {
      const nuevo = prompt('Nuevo stock:', String(p.cantidadStock ?? 0));
      if (nuevo === null) return;
      updated.cantidadStock = Number(nuevo);
    } else {
      alert('Opción inválida. Debes responder con 1, 2, 3, 4 o 5.');
      return;
    }

    const next = rows.map(x => x.codigoProducto === codigo ? updated : x);
    writeAll(next);
    renderTable();
    return;
  }

  if (action === 'del') {
    const ok = confirm('¿Borrar el producto con código: ' + codigo + '?');
    if (!ok) return;

    const removed = writeAllAndReturnRemoved(codigo);
    if (!removed) alert('No se encontró el producto.');
    renderTable();
  }
});

function renderMensajes() {
  const mensajes = loadMensajes();
  if (!mensajes.length) {
    mensajesBody.innerHTML = `
      <tr>
        <td colspan="5" style="color:var(--muted);">No hay mensajes todavía.</td>
      </tr>
    `;
    return;
  }

  mensajesBody.innerHTML = mensajes
    .slice()
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .map(m => {
      const fecha = m.createdAt ? new Date(m.createdAt).toLocaleString() : '';
          const precioVenta = m.precioVenta ?? null;
          const precioCompra = m.precioCompra ?? null;

          const precioVentaTxt = precioVenta === null || precioVenta === '' || Number.isNaN(Number(precioVenta))
            ? '—'
            : priceFmt(precioVenta);

          const precioCompraTxt = precioCompra === null || precioCompra === '' || Number.isNaN(Number(precioCompra))
            ? 'No disponible'
            : priceFmt(precioCompra);

          return `
        <tr>
          <td>${fecha}</td>
          <td>${escapeHtml(m.codigoProducto || '')}</td>
          <td>${escapeHtml(m.nombre || '')}</td>
          <td>${escapeHtml(m.contacto || '')}</td>
          <td>
            <div class="msg-card">
              <div class="msg-card-head">
                <span class="msg-pill">Precio venta</span>
                <span class="msg-price msg-price-sale">${precioVentaTxt}</span>
                <span class="msg-pill">Precio compra</span>
                <span class="msg-price msg-price-buy">${precioCompraTxt}</span>
              </div>
              <div class="msg-card-body">
                <div class="msg-line"><strong>Mensaje:</strong> ${escapeHtml(m.mensaje || '')}</div>
              </div>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"')
    .replaceAll("'", '&#039;');
}


function writeAllAndReturnRemoved(codigo) {
  const rows = readAll();
  const next = rows.filter(p => p.codigoProducto !== codigo);
  const removed = next.length !== rows.length;
  writeAll(next);
  return removed;
}

ensureAdmin();

