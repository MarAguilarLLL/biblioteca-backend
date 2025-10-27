require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const path = require('path'); // ← Agrega esta línea

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Servir archivos estáticos del frontend
app.use(express.static(path.join(__dirname, '../public')));

// Rutas de la API
app.use('/api/auth', authRoutes);

// Ruta de prueba de API
app.get('/api/health', (req, res) => {
  res.json({ 
    mensaje: 'Servidor de Biblioteca funcionando correctamente',
    base_datos: 'MySQL - biblioteca_yeak8'
  });
});

// Para todas las demás rutas, servir el frontend (importante para SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`📚 Sistema de Gestión de Biblioteca Digital`);
  console.log(`🌐 Frontend disponible en: http://localhost:${PORT}`);
});