const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const validators = require('../middleware/validators');

const authController = {
  // Validar matrícula existente
  validarMatricula: async (matricula) => {
    try {
      const [rows] = await pool.execute(
        'SELECT id_usuario FROM usuarios WHERE matricula = ?',
        [matricula]
      );
      return rows.length > 0;
    } catch (error) {
      throw error;
    }
  },

  // Registrar nuevo usuario
  registrarUsuario: async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      const { matricula, correo, contraseña, rol = 'Estudiante' } = req.body;

      // Validaciones básicas
      if (!matricula || !correo || !contraseña) {
        return res.status(400).json({ 
          error: 'Matrícula, correo y contraseña son obligatorios' 
        });
      }

      // Validar formato matrícula
      if (!validators.validarFormatoMatricula(matricula)) {
        return res.status(400).json({ 
          error: 'Formato de matrícula inválido. Debe ser E seguido de 8 dígitos (ej: E12345678)' 
        });
      }

      // Validar formato correo
      if (!validators.validarFormatoCorreo(correo)) {
        return res.status(400).json({ 
          error: 'Formato de correo inválido. Debe ser E########@merida.tecnm.mx' 
        });
      }

      // Validar correspondencia entre matrícula y correo
      if (!validators.validarCorrespondenciaMatriculaCorreo(matricula, correo)) {
        return res.status(400).json({ 
          error: 'El número de matrícula y correo no coinciden' 
        });
      }

      // Validar si matrícula ya existe
      const matriculaExiste = await authController.validarMatricula(matricula);
      if (matriculaExiste) {
        return res.status(400).json({ 
          error: 'Esta matrícula no es válida o ya está dada de alta.' 
        });
      }

      // Validar si correo ya existe
      const [correoExistente] = await connection.execute(
        'SELECT id_usuario FROM usuarios WHERE correo = ?',
        [correo]
      );

      if (correoExistente.length > 0) {
        return res.status(400).json({ 
          error: 'Este correo electrónico ya está registrado' 
        });
      }

      // Hashear contraseña
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(contraseña, saltRounds);

      // Insertar usuario en BD
      const [result] = await connection.execute(
        'INSERT INTO usuarios (matricula, correo, contraseña, rol, multa) VALUES (?, ?, ?, ?, ?)',
        [matricula, correo, hashedPassword, rol, 'ninguna']
      );

      await connection.commit();

      res.status(201).json({
        mensaje: 'Usuario registrado exitosamente',
        usuario: {
          id: result.insertId,
          matricula,
          correo,
          rol
        }
      });

    } catch (error) {
      await connection.rollback();
      console.error('Error en registro:', error);
      res.status(500).json({ 
        error: 'Error interno del servidor' 
      });
    } finally {
      connection.release();
    }
  },

  // Autenticar usuario (Login)
  autenticarUsuario: async (req, res) => {
    try {
      const { matricula, contraseña } = req.body;

      // Validar campos
      if (!matricula || !contraseña) {
        return res.status(400).json({ 
          error: 'Matrícula y contraseña son requeridos' 
        });
      }

      // Buscar usuario por matrícula
      const [usuarios] = await pool.execute(
        'SELECT * FROM usuarios WHERE matricula = ?',
        [matricula]
      );

      if (usuarios.length === 0) {
        return res.status(401).json({ 
          error: 'Credenciales incorrectas' 
        });
      }

      const usuario = usuarios[0];

      // Verificar contraseña
      const passwordValida = await bcrypt.compare(contraseña, usuario.contraseña);
      
      if (!passwordValida) {
        return res.status(401).json({ 
          error: 'Credenciales incorrectas' 
        });
      }

      // Excluir contraseña del response
      const { contraseña: _, ...usuarioSinPassword } = usuario;

      res.json({
        mensaje: 'Login exitoso',
        usuario: usuarioSinPassword
      });

    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({ 
        error: 'Error interno del servidor' 
      });
    }
  }
};

module.exports = authController;