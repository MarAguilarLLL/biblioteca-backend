const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const validators = require('../middleware/validators');
const nodemailer = require('nodemailer'); 

// --- CONFIGURACIÓN DE UTILIDADES PARA CORREO ---

// 1. Configuración del Transporter de Nodemailer
const transporter = nodemailer.createTransport({
    service: 'gmail', // Cambia a tu servicio SMTP si usas otro
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// 2. Función para generar contraseña temporal (6 caracteres alfanuméricos)
const generateTempPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let tempPass = '';
    for (let i = 0; i < 6; i++) {
        tempPass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return tempPass;
};

// 3. Función para enviar el correo con la contraseña temporal
const sendTempPasswordEmail = async (toEmail, tempPassword) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: toEmail,
        subject: 'Contraseña Temporal para Acceso - Biblioteca Digital',
        html: `
            <h1>Recuperación de Contraseña</h1>
            <p>Has solicitado una contraseña temporal para acceder a tu cuenta de la Biblioteca Digital.</p>
            <p>Tu **contraseña temporal** es:</p>
            <h2 style="color: #007bff; background-color: #f0f0f0; padding: 10px; border-radius: 5px;">
                ${tempPassword}
            </h2>
            <p>Por favor, usa esta contraseña para **iniciar sesión inmediatamente** y **cambia tu contraseña** por una nueva en la configuración de tu perfil.</p>
            <p>Si no solicitaste este cambio, por favor ignora este correo.</p>
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Correo de contraseña temporal enviado: %s', info.messageId);
    } catch (error) {
        console.error('❌ Error al enviar correo de contraseña temporal:', error);
        throw new Error('Fallo al enviar el correo con la contraseña temporal.');
    }
};

// --------------------------------------------------------------------------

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

  // 🔄 MODIFICADA: Registrar nuevo usuario (Se eliminan las restricciones de correo institucional)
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

      // 🗑️ ELIMINADAS: Estas validaciones deben estar ahora en 'validators.js' como una verificación genérica de formato.
      /*
      if (!validators.validarFormatoCorreo(correo)) {
        return res.status(400).json({ 
          error: 'Formato de correo inválido. Debe ser E########@merida.tecnm.mx' 
        });
      }

      if (!validators.validarCorrespondenciaMatriculaCorreo(matricula, correo)) {
        return res.status(400).json({ 
          error: 'El número de matrícula y correo no coinciden' 
        });
      }
      */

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

  // Autenticar usuario (Login) - Con bloqueo por 3 intentos / 5 minutos
  autenticarUsuario: async (req, res) => {
    const connection = await pool.getConnection(); // Uso de conexión para transacción de bloqueo

    try {
      const { matricula, contraseña } = req.body;

      // Validar campos
      if (!matricula || !contraseña) {
        return res.status(400).json({ 
          error: 'Matrícula y contraseña son requeridos' 
        });
      }

      // 1. Buscar usuario por matrícula (incluyendo campos de bloqueo)
      const [usuarios] = await connection.execute(
        'SELECT id_usuario, matricula, correo, contraseña, rol, intentos_fallidos, tiempo_bloqueo FROM usuarios WHERE matricula = ?',
        [matricula]
      );

      if (usuarios.length === 0) {
        return res.status(401).json({ 
          error: 'Credenciales incorrectas' 
        });
      }

      const usuario = usuarios[0];
      const ahora = new Date();

      // 2. Revisar si la cuenta está bloqueada temporalmente
      if (usuario.tiempo_bloqueo && new Date(usuario.tiempo_bloqueo).getTime() > ahora.getTime()) {
        const tiempoBloqueo = new Date(usuario.tiempo_bloqueo);
        const tiempoRestanteMs = tiempoBloqueo.getTime() - ahora.getTime();
        const minutosRestantes = Math.ceil(tiempoRestanteMs / 60000); 
        
        return res.status(403).json({ // 403 Forbidden para bloqueo
          error: `Cuenta temporalmente bloqueada. Inténtalo de nuevo en ${minutosRestantes} minutos.` 
        });
      }

      // 3. Verificar contraseña
      const passwordValida = await bcrypt.compare(contraseña, usuario.contraseña);
      
      if (!passwordValida) {
        // ❌ Contraseña INCORRECTA: Manejo de intentos
        await connection.beginTransaction();
        let nuevosIntentos = (usuario.intentos_fallidos || 0) + 1;
        let tiempoBloqueo = null;
        let mensajeError = 'Credenciales incorrectas';

        if (nuevosIntentos >= 3) {
          // Bloquear por 5 minutos
          tiempoBloqueo = new Date(ahora.getTime() + 5 * 60 * 1000); 
          nuevosIntentos = 0; // Reiniciar contador tras bloqueo
          mensajeError = 'Credenciales incorrectas. La cuenta ha sido bloqueada por 5 minutos.';
        }

        // Actualizar intentos y posible bloqueo en la BD
        await connection.execute(
          'UPDATE usuarios SET intentos_fallidos = ?, tiempo_bloqueo = ? WHERE matricula = ?',
          [nuevosIntentos, tiempoBloqueo, matricula]
        );
        
        await connection.commit();
        return res.status(401).json({ error: mensajeError });
      }

      // 4. ✅ Login EXITOSO: Resetear el contador de fallos
      if (usuario.intentos_fallidos > 0 || usuario.tiempo_bloqueo) {
        await connection.execute(
          'UPDATE usuarios SET intentos_fallidos = 0, tiempo_bloqueo = NULL WHERE matricula = ?',
          [matricula]
        );
      }

      // Excluir contraseña del response
      const { contraseña: _, ...usuarioSinPassword } = usuario;

      res.json({
        mensaje: 'Login exitoso',
        usuario: usuarioSinPassword
      });

    } catch (error) {
      await connection.rollback(); // Rollback en caso de error en la transacción
      console.error('Error en login:', error);
      res.status(500).json({ 
        error: 'Error interno del servidor' 
      });
    } finally {
      connection.release();
    }
  },
  
  // Controlador para enviar contraseña temporal por correo
  forgotPasswordTemp: async (req, res) => {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const { matricula } = req.body;

      if (!matricula || !/^E\d{8}$/.test(matricula)) {
        return res.status(400).json({ mensaje: 'Formato de matrícula inválido.' });
      }

      // 1. Buscar usuario
      const [usuarios] = await connection.execute(
        'SELECT correo FROM usuarios WHERE matricula = ?',
        [matricula]
      );

      // 2. Manejo de seguridad (no revelar si el usuario existe)
      if (usuarios.length === 0) {
        await connection.commit();
        return res.json({ 
          mensaje: 'Si la matrícula es correcta, se ha enviado un correo con la contraseña temporal.' 
        });
      }

      const userEmail = usuarios[0].correo;
      
      // 3. Generar la contraseña temporal y hashearla
      const tempPassword = generateTempPassword(); 
      const hashedPassword = await bcrypt.hash(tempPassword, 10);

      // 4. Actualizar la contraseña del usuario en la base de datos
      await connection.execute(
        'UPDATE usuarios SET contraseña = ? WHERE matricula = ?', 
        [hashedPassword, matricula]
      );

      // 5. Enviar el correo electrónico con la contraseña temporal
      await sendTempPasswordEmail(userEmail, tempPassword);

      await connection.commit();

      // 6. Respuesta de éxito
      res.json({ 
        mensaje: 'Si la matrícula es correcta, se ha enviado un correo con la contraseña temporal.'
      });

    } catch (error) {
      await connection.rollback();
      console.error('Error en solicitud de contraseña temporal:', error);
      res.status(500).json({ 
        mensaje: 'Error interno del servidor al procesar la solicitud.' 
      });
    } finally {
      connection.release();
    }
  }
};

module.exports = authController;