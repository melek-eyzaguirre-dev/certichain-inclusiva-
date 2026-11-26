import { useState } from 'react';

const PLATAFORMAS_DEMO = [
  'Coursera',
  'Platzi',
  'Udemy',
  'Domestika',
  'Universidad / Instituto',
  'Empresa Certificadora',
];

export default function LoginScreen({ onLogin }) {
  const [plataforma, setPlataforma] = useState('Coursera');
  const [otraEmpresa, setOtraEmpresa] = useState('');
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [mostrarClave, setMostrarClave] = useState(false);
  const [error, setError] = useState('');

  const esOtra =
    plataforma === 'Universidad / Instituto' ||
    plataforma === 'Empresa Certificadora';

  const nombreInstitucionFinal = esOtra
    ? otraEmpresa.trim() || plataforma
    : plataforma;

  function vibrarAviso() {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(120);
    }
  }

  function manejarEnvio(e) {
    e.preventDefault();
    const usuarioLimpio = usuario.trim();

    if (!usuarioLimpio) {
      setError('Por favor, escribe tu correo o nombre de usuario emisor.');
      return;
    }
    if (clave.trim().length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }

    setError('');
    vibrarAviso();
    onLogin({
      usuario: usuarioLimpio,
      institucion: nombreInstitucionFinal,
    });
  }

  function accesoDemo() {
    setError('');
    vibrarAviso();
    onLogin({
      usuario: `certificaciones@${nombreInstitucionFinal
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')}.org`,
      institucion: nombreInstitucionFinal,
    });
  }

  return (
    <section className="card" aria-labelledby="titulo-login">
      <h2 id="titulo-login">
        <span aria-hidden="true">🏛️</span> Acceso Emisor
      </h2>
      <p>
        Selecciona la plataforma E-learning o institución que emitirá y
        respaldará el certificado en Solana.
      </p>

      <div className="alert-visual-info">
        <span className="alert-icon" aria-hidden="true">
          ♿
        </span>
        <div>
          <strong>App 100% Inclusiva:</strong> Usa los botones superiores para
          activar <strong>Vista Baja Visión</strong> o{' '}
          <strong>Escuchar Pantalla</strong>. Todas las alertas son visuales.
        </div>
      </div>

      {error && (
        <div className="alert-error" role="alert">
          <span className="alert-icon" aria-hidden="true">
            ⚠️
          </span>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={manejarEnvio} noValidate className="field-group">
        <div className="field-group">
          <label htmlFor="campo-plataforma">
            Plataforma E-learning o Institución
          </label>
          <select
            id="campo-plataforma"
            value={plataforma}
            onChange={(e) => setPlataforma(e.target.value)}
          >
            {PLATAFORMAS_DEMO.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {esOtra && (
          <div className="field-group">
            <label htmlFor="campo-otra-empresa">
              Nombre de la institución o empresa
            </label>
            <input
              id="campo-otra-empresa"
              type="text"
              placeholder="Ej. Academia Tecnológica Chile"
              value={otraEmpresa}
              onChange={(e) => setOtraEmpresa(e.target.value)}
            />
          </div>
        )}

        <div className="field-group">
          <label htmlFor="campo-usuario">Correo institucional</label>
          <input
            id="campo-usuario"
            type="text"
            inputMode="email"
            autoComplete="username"
            placeholder="admin@institucion.org"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label htmlFor="campo-clave">Contraseña</label>
          <div className="password-row">
            <input
              id="campo-clave"
              type={mostrarClave ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Mínimo 4 caracteres"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
            />
            <button
              type="button"
              className="btn-compact"
              onClick={() => setMostrarClave((prev) => !prev)}
              aria-pressed={mostrarClave}
            >
              {mostrarClave ? '🙈 Ocultar' : '👁️ Ver'}
            </button>
          </div>
        </div>

        <button type="submit" className="btn-primary">
          ✅ Entrar como {nombreInstitucionFinal}
        </button>
      </form>

      <button type="button" className="btn-secondary" onClick={accesoDemo}>
        ⚡ Acceso Demo Rápido ({nombreInstitucionFinal})
      </button>
    </section>
  );
}