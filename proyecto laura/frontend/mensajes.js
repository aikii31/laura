const STORAGE_KEY = 'ferretoca_mensajes_v1';

export function loadMensajes() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveMensaje(mensaje) {
  const list = loadMensajes();
  list.push(mensaje);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function clearMensajes() {
  localStorage.removeItem(STORAGE_KEY);
}

