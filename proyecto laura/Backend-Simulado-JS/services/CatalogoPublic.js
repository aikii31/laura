import { readAll } from './db.js';

export default class CatalogoPublic {
  mostrarProductos() {
    return readAll();
  }

  filtrarPorCategoria(categoria) {
    const rows = readAll();
    if (!categoria || categoria.toLowerCase() === 'todos') return rows;
    return rows.filter(p => String(p.categoria).toLowerCase() === String(categoria).toLowerCase());
  }

  buscarProducto(criterio) {
    const rows = readAll();
    const c = String(criterio || '').trim().toLowerCase();
    if (!c) return rows;

    return rows.filter(p => {
      const hayNombre = String(p.nombre).toLowerCase().includes(c);
      const hayCodigo = String(p.codigoProducto).toLowerCase().includes(c);
      return hayNombre || hayCodigo;
    });
  }
}

