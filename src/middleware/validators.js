const validarFormatoMatricula = (matricula) => {
  const matriculaRegex = /^E\d{8}$/;
  return matriculaRegex.test(matricula);
};

// 🔄 MODIFICADA: Permite cualquier formato de correo válido (ej. algo@dominio.com)
const validarFormatoCorreo = (correo) => {
  const correoRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return correoRegex.test(correo);
};

// 🗑️ ELIMINADA la función validarCorrespondenciaMatriculaCorreo

const validarCamposRegistro = (req, res, next) => {
  const { matricula, correo, contraseña, rol } = req.body;

  const errores = [];

  // Validar formato de matrícula: E + 8 dígitos
  if (matricula && !validarFormatoMatricula(matricula)) {
    errores.push('La matrícula debe tener el formato E seguido de 8 dígitos (ej: E12345678)');
  }

  // 🔄 MODIFICADA: Ahora solo valida formato de correo genérico
  if (correo && !validarFormatoCorreo(correo)) {
    errores.push('El formato del correo electrónico es inválido.');
  }

  // 🗑️ ELIMINADA la validación de correspondencia
  /*
  if (matricula && correo && !validarCorrespondenciaMatriculaCorreo(matricula, correo)) {
    errores.push('El número de la matrícula y el correo deben coincidir (ej: E12345678 y E12345678@merida.tecnm.mx)');
  }
  */

  // Validar longitud de matrícula
  if (matricula && matricula.length !== 9) {
    errores.push('La matrícula debe tener exactamente 9 caracteres (E + 8 dígitos)');
  }

  // Validar fortaleza de contraseña
  if (contraseña && contraseña.length < 6) {
    errores.push('La contraseña debe tener al menos 6 caracteres');
  }

  // Validar rol permitido
  const rolesPermitidos = ['Administrador', 'Bibliotecario', 'Estudiante'];
  if (rol && !rolesPermitidos.includes(rol)) {
    errores.push('Rol no válido');
  }

  if (errores.length > 0) {
    return res.status(400).json({ errores });
  }

  next();
};

const validarCamposLogin = (req, res, next) => {
  const { matricula, contraseña } = req.body;

  if (!matricula || !contraseña) {
    return res.status(400).json({ 
      error: 'Matrícula y contraseña son requeridos' 
    });
  }

  next();
};

module.exports = { 
  validarCamposRegistro, 
  validarCamposLogin,
  validarFormatoMatricula,
  validarFormatoCorreo
  // 🗑️ ELIMINADA la exportación de validarCorrespondenciaMatriculaCorreo
};