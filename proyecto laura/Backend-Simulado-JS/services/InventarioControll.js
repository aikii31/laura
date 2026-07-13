import Product from '../models/Product.js';
import { readAll, writeAll } from './db.js';

export default class InventarioControll {
  listarTodos() {
    const rows = readAll();
    return rows.map(r => {
      const p = new Product(r.codigoProducto, r.nombre, r.categoria, r.precio, r.cantidadStock);
      p.precioCompra = Number(r.precioCompra || 0);
      return p;
    });
  }

  buscarPorCodigo(codigo) {
    const rows = readAll();
    const found = rows.find(p => p.codigoProducto === codigo);
    if (!found) return null;
    const p = new Product(found.codigoProducto, found.nombre, found.categoria, found.precio, found.cantidadStock);
    p.precioCompra = Number(found.precioCompra || 0);
    return p;
  }

  guardarProducto(p) {
    const rows = readAll();
    const exists = rows.some(x => x.codigoProducto === p.codigoProducto);
    if (exists) return false;

    const toStore = {
      codigoProducto: p.codigoProducto,
      nombre: p.nombre,
      categoria: p.categoria,
      precio: p.precio,
      // Precio de compra solo lo maneja admin (guardado, pero no se renderiza en catálogo)
      precioCompra: Number(p.precioCompra || 0),
      cantidadStock: p.cantidadStock,
      imagen: p.imagen || '',
      imagenesDescripcion: Array.isArray(p.imagenesDescripcion) ? p.imagenesDescripcion : []
    };


    rows.push(toStore);
    writeAll(rows);
    return true;
  }

  actualizarPrecio(codigo, nuevoPrecio) {
    const rows = readAll();
    const idx = rows.findIndex(p => p.codigoProducto === codigo);
    if (idx < 0) return false;

    rows[idx].precio = Number(nuevoPrecio);
    writeAll(rows);
    return true;
  }

  eliminarProducto(codigo) {
    return writeAllAndReturnRemoved(codigo);
  }

  actualizarImagen(codigo, nuevaImagenDataUrl) {
    const rows = readAll();
    const idx = rows.findIndex(p => p.codigoProducto === codigo);
    if (idx < 0) return false;
    rows[idx].imagen = nuevaImagenDataUrl;
    writeAll(rows);
    return true;
  }
}

function writeAllAndReturnRemoved(codigo) {
  const rows = readAll();
  const next = rows.filter(p => p.codigoProducto !== codigo);
  const removed = next.length !== rows.length;
  writeAll(next);
  return removed;
}


