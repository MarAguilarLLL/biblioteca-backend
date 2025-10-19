const mysql = require('mysql2/promise');
require('dotenv').config();

const config = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'bibloteca',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

console.log('🔧 Configuración de BD:', {
  host: config.host,
  user: config.user,
  database: config.database
});

const pool = mysql.createPool(config);

// Probar la conexión inmediatamente
pool.getConnection()
  .then(connection => {
    console.log('✅ Conexión a MySQL exitosa!');
    connection.release();
  })
  .catch(error => {
    console.error('❌ Error de conexión a MySQL:');
    console.error('   Mensaje:', error.message);
    console.error('   Código:', error.code);
    console.log('\n💡 Soluciones:');
    console.log('   1. Verifica que MySQL esté corriendo');
    console.log('   2. Revisa el archivo .env');
    console.log('   3. Confirma que la base de datos existe');
    process.exit(1);
  });

module.exports = pool;