// Generar matrícula y correo válidos para pruebas
const generarMatriculaCorreoValidos = () => {
  // Generar 8 dígitos aleatorios
  const digitos = Math.floor(10000000 + Math.random() * 90000000).toString();
  const matricula = `E${digitos}`;
  const correo = `E${digitos}@merida.tecnm.mx`;
  
  return { matricula, correo };
};

// Ejemplo de uso para pruebas
const ejemploDatos = generarMatriculaCorreoValidos();
console.log('Ejemplo para pruebas:', ejemploDatos);
// Output: { matricula: 'E12345678', correo: 'E12345678@merida.tecnm.mx' }

module.exports = { generarMatriculaCorreoValidos };