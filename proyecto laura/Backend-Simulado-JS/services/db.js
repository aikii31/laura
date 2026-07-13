const STORAGE_KEY = 'ferretoca_productos_v1';

function safeParse(json, fallback) {
  try {
    const v = JSON.parse(json);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function ensureSeed() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) return;

  const seed = [
    {
      codigoProducto: 'MK-FILT-001',
      nombre: 'Filtro de Gasoil para Camión Mack',
      categoria: 'Motor',
      precio: 45.0,
      cantidadStock: 12,
      imagen: 'https://images.unsplash.com/photo-1601972599720-9f4b2a2a7d7a?auto=format&fit=crop&w=800&q=60'
    },
    {
      codigoProducto: 'BR-FREN-010',
      nombre: 'Pastillas de Freno (Juego)',
      categoria: 'Frenos',
      precio: 120.5,
      cantidadStock: 6,
      imagen: 'https://images.unsplash.com/photo-1626766489052-efb2e5f3c9e4?auto=format&fit=crop&w=800&q=60'
    },
    {
      codigoProducto: 'TR-TRAN-021',
      nombre: 'Sensor de Transmisión',
      categoria: 'Transmisión',
      precio: 89.99,
      cantidadStock: 0,
      imagen: 'https://images.unsplash.com/photo-1603365568715-3a2f3a64d77b?auto=format&fit=crop&w=800&q=60'
    },
    {
      codigoProducto: 'SS-SUSP-030',
      nombre: 'Amortiguador Frontal Reforzado',
      categoria: 'Suspensión',
      precio: 210.0,
      cantidadStock: 3,
      imagen: 'https://images.unsplash.com/photo-1542365887-7f0c8c3f7c07?auto=format&fit=crop&w=800&q=60'
    },
    {
      codigoProducto: 'EL-ELEC-040',
      nombre: 'Relé Eléctrico 12V',
      categoria: 'Eléctrico',
      precio: 35.75,
      cantidadStock: 18,
      imagen: 'https://images.unsplash.com/photo-1581092919535-7146a4f9a0d4?auto=format&fit=crop&w=800&q=60'
    }
  ];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
}

export function readAll() {
  ensureSeed();
  return safeParse(localStorage.getItem(STORAGE_KEY), []);
}

export function writeAll(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function upsert(product) {
  const all = readAll();
  const idx = all.findIndex(p => p.codigoProducto === product.codigoProducto);
  if (idx >= 0) {
    all[idx] = product;
  } else {
    all.push(product);
  }
  writeAll(all);
}

export function removeByCodigo(codigoProducto) {
  const all = readAll();
  const next = all.filter(p => p.codigoProducto !== codigoProducto);
  writeAll(next);
  return next.length !== all.length;
}

