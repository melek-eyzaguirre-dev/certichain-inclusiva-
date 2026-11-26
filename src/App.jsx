import { useEffect, useRef, useState } from 'react';
import LoginScreen from './components/LoginScreen';
import CertificateFormScreen from './components/CertificateFormScreen';
import VerificationScreen from './components/VerificationScreen';
import PublicVerifierScreen from './components/PublicVerifierScreen';

function leerDatosQRDesdeUrl() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  if (params.get('modo') !== 'verificar') return null;

  return {
    id: params.get('id') || '',
    institucion: params.get('institucion') || '',
    nombre: params.get('nombre') || '',
    curso: params.get('curso') || '',
    urlOrigen: params.get('urlOrigen') || '',
    fecha: params.get('fecha') || '',
    sha256: params.get('sha256') || '',
    asset: params.get('asset') || '',
  };
}

export default function App() {
  const [datosQrUrl, setDatosQrUrl] = useState(() => leerDatosQRDesdeUrl());
  const [modoValidadorManual, setModoValidadorManual] = useState(false);

  const [sesion, setSesion] = useState(null);
  const [certificado, setCertificado] = useState(null);
  const [modoBajaVision, setModoBajaVision] = useState(false);
  const [leyendoVoz, setLeyendoVoz] = useState(false);
  const mainRef = useRef(null);

  const enVistaValidador = Boolean(datosQrUrl) || modoValidadorManual;
  const pasoActual = !sesion ? 1 : !certificado ? 2 : 3;

  useEffect(() => {
    if (modoBajaVision) {
      document.documentElement.setAttribute('data-tema', 'baja-vision');
    } else {
      document.documentElement.removeAttribute('data-tema');
    }
  }, [modoBajaVision]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setLeyendoVoz(false);
    }
  }, [pasoActual, enVistaValidador]);

  function alternarLecturaPantalla() {
    if (!('speechSynthesis' in window)) {
      alert('Tu navegador no soporta lectura en voz alta.');
      return;
    }

    if (leyendoVoz) {
      window.speechSynthesis.cancel();
      setLeyendoVoz(false);
      return;
    }

    const textoPantalla =
      mainRef.current?.innerText ||
      'Bienvenido a CertiChain, plataforma inclusiva de certificados verificables en Solana.';

    const encabezadoVoz = enVistaValidador
      ? 'Validador público de certificados.'
      : `Paso ${pasoActual} de 3.`;

    const mensaje = new SpeechSynthesisUtterance(
      `${encabezadoVoz} ${textoPantalla}`
    );
    mensaje.lang = 'es-ES';
    mensaje.rate = 0.95;

    mensaje.onend = () => setLeyendoVoz(false);
    mensaje.onerror = () => setLeyendoVoz(false);

    setLeyendoVoz(true);
    window.speechSynthesis.speak(mensaje);
  }

  function salirDeValidador() {
    setDatosQrUrl(null);
    setModoValidadorManual(false);
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }

  function cerrarSesion() {
    setCertificado(null);
    setSesion(null);
  }

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-row">
          <h1 className="brand-title">
            <span aria-hidden="true">🛡️</span> CertiChain
          </h1>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {!enVistaValidador ? (
              <button
                type="button"
                className="btn-compact"
                onClick={() => setModoValidadorManual(true)}
              >
                🔍 Validar QR / PDF
              </button>
            ) : (
              <button
                type="button"
                className="btn-compact"
                onClick={salirDeValidador}
              >
                🏛️ Modo Emisor
              </button>
            )}

            {sesion && !enVistaValidador && (
              <button
                type="button"
                className="btn-compact"
                onClick={cerrarSesion}
              >
                🚪 Salir
              </button>
            )}
          </div>
        </div>

        {/* Controles rápidos de Accesibilidad Universal */}
        <div
          className="a11y-toolbar"
          role="region"
          aria-label="Opciones de accesibilidad"
        >
          <button
            type="button"
            className="btn-a11y"
            onClick={() => setModoBajaVision((prev) => !prev)}
            aria-pressed={modoBajaVision}
          >
            <span aria-hidden="true">{modoBajaVision ? '👁️' : '🎨'}</span>
            {modoBajaVision ? 'Vista Baja Visión' : 'Vista Profesional'}
          </button>

          <button
            type="button"
            className="btn-a11y"
            onClick={alternarLecturaPantalla}
            aria-pressed={leyendoVoz}
          >
            <span aria-hidden="true">{leyendoVoz ? '⏹️' : '🔊'}</span>
            {leyendoVoz ? 'Detener Voz' : 'Escuchar Pantalla'}
          </button>
        </div>

        {/* Barra visual de progreso (solo en flujo de emisión) */}
        {!enVistaValidador && (
          <nav aria-label="Progreso del certificado" className="stepper-visual">
            <div
              className={`step-pill ${
                pasoActual === 1 ? 'activo' : 'completado'
              }`}
            >
              1. 🏛️ Entidad
            </div>
            <div
              className={`step-pill ${
                pasoActual === 2 ? 'activo' : pasoActual > 2 ? 'completado' : ''
              }`}
            >
              2. 📄 Diploma
            </div>
            <div className={`step-pill ${pasoActual === 3 ? 'activo' : ''}`}>
              3. 🔗 QR + Solana
            </div>
          </nav>
        )}
      </header>

      <main ref={mainRef}>
        {enVistaValidador ? (
          <PublicVerifierScreen
            datosUrl={datosQrUrl}
            onVolverInicio={salirDeValidador}
          />
        ) : (
          <>
            {pasoActual === 1 && (
              <LoginScreen onLogin={(datos) => setSesion(datos)} />
            )}

            {pasoActual === 2 && (
              <CertificateFormScreen
                sesion={sesion}
                onCertificadoGenerado={(cert) => setCertificado(cert)}
              />
            )}

            {pasoActual === 3 && (
              <VerificationScreen
                certificado={certificado}
                onVolver={() => setCertificado(null)}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}