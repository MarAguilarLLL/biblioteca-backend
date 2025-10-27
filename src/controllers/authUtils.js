/**
 * Genera una contraseña temporal alfanumérica de 6 caracteres.
 * @returns {string} Contraseña temporal.
 */
const generateTempPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let tempPass = '';
    for (let i = 0; i < 6; i++) {
        tempPass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return tempPass;
};

module.exports = {
    generateTempPassword
};