const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarNombre(valor) {
  const nombre = valor.trim();

  if (!nombre) return 'El nombre es obligatorio';
  if (nombre.length < 2) return 'El nombre debe tener al menos 2 caracteres';
  if (nombre.length > 80) return 'El nombre no puede superar los 80 caracteres';

  return '';
}

export function validarCorreo(valor) {
  const correo = valor.trim();

  if (!correo) return 'El correo es obligatorio';
  if (!CORREO.test(correo)) return 'El correo no es válido';

  return '';
}

export function validarContrasena(valor, { minimo = 1 } = {}) {
  if (!valor) return 'La contraseña es obligatoria';
  if (valor.length < minimo) return `La contraseña debe tener al menos ${minimo} caracteres`;
  if (valor.length > 72) return 'La contraseña no puede superar los 72 caracteres';

  return '';
}

export function validarRegistro({ nombre, correo, contrasena }) {
  return {
    nombre: validarNombre(nombre),
    correo: validarCorreo(correo),
    contrasena: validarContrasena(contrasena, { minimo: 8 }),
  };
}

export function validarLogin({ correo, contrasena }) {
  return {
    correo: validarCorreo(correo),
    contrasena: validarContrasena(contrasena),
  };
}

export function hayErrores(errores) {
  return Object.values(errores).some(Boolean);
}
