export default class PanelAdministrativ {
  constructor() {
    this.usuarioLogueado = null;
    // Credenciales únicas del dueño (simulado)
    // Cambia esto si deseas otra cuenta.
    this._credencial = {
      usuario: 'admin@ferretoca.com',
      contrasena: 'Ferretoca123!'
    };
  }

  autenticar(usuario, contrasena) {
    const ok =
      usuario === this._credencial.usuario &&
      contrasena === this._credencial.contrasena;

    if (ok) {
      this.usuarioLogueado = usuario;
      sessionStorage.setItem('ferretoca_admin_session_v1', usuario);
    }

    return ok;
  }

  cargarSesion() {
    this.usuarioLogueado = sessionStorage.getItem('ferretoca_admin_session_v1');
    return !!this.usuarioLogueado;
  }

  mostrarFormularioAgregar() {
    // Se resuelve desde admin.html/JS del UI
    // este método existe para cumplir el diseño solicitado.
  }

  mostrarFormularioEditar(codigo) {
    // Se resuelve desde admin.html/JS del UI
  }
}

