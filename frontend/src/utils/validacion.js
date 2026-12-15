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

function validarTitulo(valor) {
  const titulo = valor.trim();

  if (!titulo) return 'El título es obligatorio';
  if (titulo.length > 120) return 'El título no puede superar los 120 caracteres';

  return '';
}

function validarEmpresa(valor) {
  const empresa = valor.trim();

  if (!empresa) return 'La empresa es obligatoria';
  if (empresa.length > 120) return 'La empresa no puede superar los 120 caracteres';

  return '';
}

function validarDescripcion(valor) {
  const descripcion = valor.trim();

  if (!descripcion) return 'La descripción es obligatoria';
  if (descripcion.length > 2000) return 'La descripción no puede superar los 2000 caracteres';

  return '';
}

function validarContacto(valor) {
  const contacto = valor.trim();

  if (!contacto) return 'El contacto es obligatorio';
  if (contacto.length < 5) return 'El contacto debe tener al menos 5 caracteres';
  if (contacto.length > 300) return 'El contacto no puede superar los 300 caracteres';

  return '';
}

function validarSalario(valor) {
  const salario = valor.trim();

  if (!salario) return '';
  if (!/^\d+$/.test(salario)) return 'El salario debe ser un número entero mayor o igual a 0';

  return '';
}

function validarRequisitos(valor) {
  if (valor.trim().length > 1000) return 'Los requisitos no pueden superar los 1000 caracteres';

  return '';
}

export function validarVacante({ titulo, empresa, descripcion, modalidad, municipio, contacto, salario, requisitos }) {
  return {
    titulo: validarTitulo(titulo),
    empresa: validarEmpresa(empresa),
    descripcion: validarDescripcion(descripcion),
    modalidad: modalidad ? '' : 'Elige una modalidad',
    municipio: municipio ? '' : 'Elige un municipio',
    contacto: validarContacto(contacto),
    salario: validarSalario(salario),
    requisitos: validarRequisitos(requisitos),
  };
}

export function hayErrores(errores) {
  return Object.values(errores).some(Boolean);
}
