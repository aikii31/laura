export default class Product {
  constructor(codigoProducto, nombre, categoria, precio, cantidadStock) {
    this.codigoProducto = codigoProducto;
    this.nombre = nombre;
    this.categoria = categoria;
    this.precio = precio;
    this.cantidadStock = cantidadStock;

    // Imagen de portada y galería para descripción (simulado)
    this.imagen = '';
    this.imagenesDescripcion = [];

    // Precio de compra (admin) - se guarda pero no se muestra al cliente
    this.precioCompra = 0;
  }


  getCodigoProducto() {
    return this.codigoProducto;
  }
  setCodigoProducto(v) {
    this.codigoProducto = v;
  }

  getNombre() {
    return this.nombre;
  }
  setNombre(v) {
    this.nombre = v;
  }

  getCategoria() {
    return this.categoria;
  }
  setCategoria(v) {
    this.categoria = v;
  }

  getPrecio() {
    return this.precio;
  }
  setPrecio(v) {
    this.precio = v;
  }

  getCantidadStock() {
    return this.cantidadStock;
  }
  setCantidadStock(v) {
    this.cantidadStock = v;
  }
}

