const nodemailer = require('nodemailer');

// Asume que las variables de entorno EMAIL_USER y EMAIL_PASS están configuradas
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

/**
 * Función para enviar un correo con la contraseña temporal.
 * @param {string} toEmail - El correo electrónico del destinatario.
 * @param {string} tempPassword - La contraseña temporal generada.
 */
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
            <p>Esta contraseña es sensible a mayúsculas y minúsculas.</p>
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

module.exports = {
    sendTempPasswordEmail
};