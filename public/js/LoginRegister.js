// Componente de Login y Registro
function LoginRegister() {
  const [isLogin, setIsLogin] = React.useState(true);
  const [isRecovery, setIsRecovery] = React.useState(false);
  const [formData, setFormData] = React.useState({
    matricula: '',
    correo: '',
    contraseña: '',
    rol: 'Estudiante'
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
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          matricula: formData.matricula,
          contraseña: formData.contraseña
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Error en login');
      }

      alert('✅ Login exitoso');
      console.log('Usuario logueado:', data.usuario);
      // Aquí puedes redirigir o guardar el estado global
      
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  // Manejar envío de registro
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      // Validaciones
      const matriculaRegex = /^E\d{8}$/;
      const correoRegex = /^E\d{8}@merida\.tecnm\.mx$/;

      if (!matriculaRegex.test(formData.matricula)) {
        alert('Error: La matrícula debe tener el formato E seguido de 8 dígitos');
        return;
      }

      if (!correoRegex.test(formData.correo)) {
        alert('Error: El correo debe tener el formato E########@merida.tecnm.mx');
        return;
      }

      // Validar coincidencia
      const numeroMatricula = formData.matricula.substring(1);
      const numeroCorreo = formData.correo.substring(1, 9);
      
      if (numeroMatricula !== numeroCorreo) {
        alert('Error: El número de matrícula y correo deben coincidir');
        return;
      }

      const response = await fetch('/api/auth/registro', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || data.errores?.join(', '));
      }

      alert('✅ Usuario registrado exitosamente');
      setIsLogin(true); // Cambiar a login después del registro
      setFormData({ matricula: '', correo: '', contraseña: '', rol: 'Estudiante' });
      
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  // Manejar recuperación de contraseña
  const handleRecovery = async (e) => {
    e.preventDefault();
    try {
      // Simulamos la recuperación (en un sistema real llamarías a tu API)
      alert(`📧 Se ha enviado un enlace de recuperación al correo asociado a la matrícula ${recoveryData.matricula}`);
      
      // Volver al login
      setIsRecovery(false);
      setRecoveryData({ matricula: '' });
      
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  // Mostrar formulario de recuperación
  const showRecovery = () => {
    setIsRecovery(true);
    setIsLogin(false);
  };

  // Volver al login
  const showLogin = () => {
    setIsRecovery(false);
    setIsLogin(true);
  };

  // Cambiar a registro
  const showRegister = () => {
    setIsRecovery(false);
    setIsLogin(false);
  };

  // Renderizar formulario de LOGIN
  const renderLoginForm = () => {
    return (
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo-title">
            <div className="logo">
              <span>📚</span>
            </div>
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
  };

  // Renderizar formulario de REGISTRO
  const renderRegisterForm = () => {
    return (
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo-title">
            <div className="logo">
              <span>📚</span>
            </div>
            <h1 className="main-title">Biblioteca YEAK8</h1>
          </div>
          
          <div className="register-title">
            <h2>Crear Cuenta</h2>
            <p>Regístrate en el sistema</p>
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
            <label className="section-label">Correo Institucional</label>
            <input 
              type="email" 
              name="correo"
              placeholder="E12345678@merida.tecnm.mx" 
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
            <label className="section-label">Rol</label>
            <select 
              name="rol"
              value={formData.rol}
              onChange={handleInputChange}
            >
              <option value="Estudiante">Estudiante</option>
              <option value="Bibliotecario">Bibliotecario</option>
              <option value="Administrador">Administrador</option>
            </select>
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
  };

  // Renderizar formulario de RECUPERACIÓN
  const renderRecoveryForm = () => {
    return (
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo-title">
            <div className="logo">
              <span>📚</span>
            </div>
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
  };

  return (
    <div className={`auth-container ${isLogin ? 'login-mode' : 'register-mode'}`}>
      <div className="background-elements">
        <div className="circle circle-1"></div>
        <div className="circle circle-2"></div>
        <div className="circle circle-3"></div>
        <div className="wave"></div>
      </div>

      {/* Mostrar el formulario correspondiente */}
      {isLogin && !isRecovery && renderLoginForm()}
      {!isLogin && !isRecovery && renderRegisterForm()}
      {isRecovery && renderRecoveryForm()}
    </div>
  );
}