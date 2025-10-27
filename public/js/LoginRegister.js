// Componente de Login y Registro (solo para estudiantes, con confirmación de contraseña)
function LoginRegister() {
  const [isLogin, setIsLogin] = React.useState(true);
  const [isRecovery, setIsRecovery] = React.useState(false);
  const [formData, setFormData] = React.useState({
    matricula: '',
    correo: '',
    contraseña: '',
    confirmarContraseña: '',
    rol: 'Estudiante' // Fijado automáticamente
  });
  const [recoveryData, setRecoveryData] = React.useState({
    matricula: ''
  });

  // Manejar cambios en los formularios
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRecoveryChange = (e) => {
    const { name, value } = e.target;
    setRecoveryData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Manejar envío de login
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matricula: formData.matricula,
          contraseña: formData.contraseña
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Error en login');

      alert('✅ Login exitoso');
      console.log('Usuario logueado:', data.usuario);
      
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  // 🔄 MODIFICADA: Manejar envío de registro (permite cualquier correo válido)
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      // Validaciones básicas
      const matriculaRegex = /^E\d{8}$/;
      // 🔄 MODIFICADA: Regex de correo genérica
      const correoRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 

      if (!matriculaRegex.test(formData.matricula)) {
        alert('Error: La matrícula debe tener el formato E seguido de 8 dígitos');
        return;
      }

      // 🔄 MODIFICADA: Ahora solo valida formato genérico
      if (!correoRegex.test(formData.correo)) {
        alert('Error: El formato del correo electrónico es inválido.');
        return;
      }

      // 🗑️ ELIMINADA: La validación de coincidencia matrícula y correo
      /*
      const numeroMatricula = formData.matricula.substring(1);
      const numeroCorreo = formData.correo.substring(1, 9);
      if (numeroMatricula !== numeroCorreo) {
        alert('Error: El número de matrícula y correo deben coincidir');
        return;
      }
      */

      // Validar contraseñas iguales
      if (formData.contraseña !== formData.confirmarContraseña) {
        alert('Error: Las contraseñas no coinciden');
        return;
      }

      // Enviar datos
      const response = await fetch('/api/auth/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matricula: formData.matricula,
          correo: formData.correo,
          contraseña: formData.contraseña,
          rol: 'Estudiante'
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.errores?.join(', '));

      alert('✅ Usuario registrado exitosamente');
      setIsLogin(true);
      setFormData({
        matricula: '',
        correo: '',
        contraseña: '',
        confirmarContraseña: '',
        rol: 'Estudiante'
      });
      
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  // Manejar recuperación de contraseña
  const handleRecovery = async (e) => {
    e.preventDefault();
    try {
      alert(`📧 Se ha enviado un enlace de recuperación al correo asociado a la matrícula ${recoveryData.matricula}`);
      setIsRecovery(false);
      setRecoveryData({ matricula: '' });
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  const showRecovery = () => {
    setIsRecovery(true);
    setIsLogin(false);
  };

  const showLogin = () => {
    setIsRecovery(false);
    setIsLogin(true);
  };

  const showRegister = () => {
    setIsRecovery(false);
    setIsLogin(false);
  };

  // Formulario LOGIN (Sin cambios)
  const renderLoginForm = () => (
    <div className="auth-card">
      <div className="auth-header">
        <div className="logo-title">
          <div className="logo"><span>📚</span></div>
          <h1 className="main-title">Biblioteca YEAK8</h1>
        </div>
        <div className="login-welcome">
          <h2>Bienvenido</h2>
          <p>Inicia sesión en tu cuenta</p>
        </div>
      </div>

      <form onSubmit={handleLogin}>
        <div className="input-group">
          <div className="login-input">
            <span className="input-icon">👤</span>
            <input 
              type="text" 
              name="matricula"
              placeholder="Matrícula (E12345678)" 
              pattern="E\d{8}"
              value={formData.matricula}
              onChange={handleInputChange}
              required 
            />
          </div>
        </div>

        <div className="input-group">
          <div className="login-input">
            <span className="input-icon">🔒</span>
            <input 
              type="password" 
              name="contraseña"
              placeholder="Contraseña" 
              value={formData.contraseña}
              onChange={handleInputChange}
              required 
            />
          </div>
        </div>

        <button type="submit" className="btn-login">
          Ingresar al Sistema
          <span className="btn-arrow">→</span>
        </button>
      </form>

      <div className="login-options">
        <button type="button" className="recover-btn" onClick={showRecovery}>
          ¿Olvidaste tu contraseña?
        </button>
      </div>
      
      <div className="toggle-section">
        <p>¿No tienes cuenta? 
          <button type="button" className="toggle-btn" onClick={showRegister}>
            Regístrate aquí
          </button>
        </p>
      </div>
    </div>
  );

  // 🔄 MODIFICADA: Formulario REGISTRO (cambio de etiqueta y placeholder de correo)
  const renderRegisterForm = () => (
    <div className="auth-card">
      <div className="auth-header">
        <div className="logo-title">
          <div className="logo"><span>📚</span></div>
          <h1 className="main-title">Biblioteca YEAK8</h1>
        </div>
        <div className="register-title">
          <h2>Crear Cuenta</h2>
          <p>Registro exclusivo para estudiantes</p>
        </div>
      </div>

      <form onSubmit={handleRegister}>
        <div className="form-section">
          <label className="section-label">
            Matrícula <span className="requirement">(Formato: E12345678)</span>
          </label>
          <input 
            type="text" 
            name="matricula"
            placeholder="E12345678" 
            pattern="E\d{8}"
            value={formData.matricula}
            onChange={handleInputChange}
            required 
          />
        </div>

        <div className="form-section">
          {/* 🔄 CAMBIO: Etiqueta y Placeholder */}
          <label className="section-label">Correo Electrónico</label>
          <input 
            type="email" 
            name="correo"
            placeholder="ejemplo@dominio.com" 
            value={formData.correo}
            onChange={handleInputChange}
            required 
          />
        </div>

        <div className="form-section">
          <label className="section-label">Contraseña</label>
          <input 
            type="password" 
            name="contraseña"
            placeholder="Mínimo 6 caracteres" 
            minLength="6"
            value={formData.contraseña}
            onChange={handleInputChange}
            required 
          />
        </div>

        <div className="form-section">
          <label className="section-label">Confirmar Contraseña</label>
          <input 
            type="password" 
            name="confirmarContraseña"
            placeholder="Confirme su contraseña" 
            minLength="6"
            value={formData.confirmarContraseña}
            onChange={handleInputChange}
            required 
          />
        </div>

        <button type="submit" className="btn-register">
          Crear Cuenta
        </button>
      </form>

      <div className="toggle-section">
        <p>¿Ya tienes cuenta? 
          <button type="button" className="toggle-btn" onClick={showLogin}>
            Inicia sesión aquí
          </button>
        </p>
      </div>
    </div>
  );

  // Formulario RECUPERAR CONTRASEÑA (Sin cambios)
  const renderRecoveryForm = () => (
    <div className="auth-card">
      <div className="auth-header">
        <div className="logo-title">
          <div className="logo"><span>📚</span></div>
          <h1 className="main-title">Biblioteca YEAK8</h1>
        </div>
        <div className="recovery-title">
          <h2>Recuperar Contraseña</h2>
          <p>Ingresa tu matrícula para recuperar tu contraseña</p>
        </div>
      </div>

      <form onSubmit={handleRecovery}>
        <div className="form-section">
          <label className="section-label">Matrícula</label>
          <input 
            type="text" 
            name="matricula"
            placeholder="E12345678" 
            pattern="E\d{8}"
            value={recoveryData.matricula}
            onChange={handleRecoveryChange}
            required 
          />
        </div>
        
        <button type="submit" className="btn-recovery">
          Enviar Enlace de Recuperación
        </button>
      </form>

      <div className="toggle-section">
        <p>¿Recordaste tu contraseña? 
          <button type="button" className="toggle-btn" onClick={showLogin}>
            Inicia sesión aquí
          </button>
        </p>
      </div>
    </div>
  );

  return (
    <div className={`auth-container ${isLogin ? 'login-mode' : 'register-mode'}`}>
      <div className="background-elements">
        <div className="circle circle-1"></div>
        <div className="circle circle-2"></div>
        <div className="circle circle-3"></div>
        <div className="wave"></div>
      </div>

      {isLogin && !isRecovery && renderLoginForm()}
      {!isLogin && !isRecovery && renderRegisterForm()}
      {isRecovery && renderRecoveryForm()}
    </div>
  );
}