import { useEffect, useRef, useState } from 'react';
import LoginScreen from './components/LoginScreen';
import CertificateFormScreen from './components/CertificateFormScreen';
import VerificationScreen from './components/VerificationScreen';
import PublicVerifierScreen from './components/PublicVerifierScreen';
import { translations } from './i18n/translations';
import AccessibilityHub, { dispararVibracion } from './components/AccessibilityHub';

/**
 * Extrae los metadatos embebidos en los parámetros de la URL cuando un usuario
 * escanea el código QR del certificado (?modo=verificar&sha256=...).
 * Permite auditoría pública inmediata sin necesidad de base de datos centralizada ni wallet.
 */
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

/**
 * Detecta si la URL incluye el parámetro ?lang=en|es|pt|it|fr|de para abrir
 * la dApp directamente en el idioma solicitado (alcance global en un solo subdominio).
 */
function leerIdiomaInicial() {
  if (typeof window === 'undefined') return 'es';
  const params = new URLSearchParams(window.location.search);
  const langUrl = params.get('lang');
  return langUrl && translations[langUrl] ? langUrl : 'es';
}

export default function App() {
  // Estado global de internacionalización (6 idiomas soportados)
  const [idioma, setIdioma] = useState(() => leerIdiomaInicial());
  const t = translations[idioma] || translations.es;

  // Estados de navegación entre flujo Emisor (3 pasos) y Validador Público Anti-Fraude
  const [datosQrUrl, setDatosQrUrl] = useState(() => leerDatosQRDesdeUrl());
  const [modoValidadorManual, setModoValidadorManual] = useState(false);
  const [sesion, setSesion] = useState(null);
  const [certificado, setCertificado] = useState(null);

  // Estados de Accesibilidad Universal WCAG 2.2 (Baja Visión + Hipoacusia + Háptico)
  const [modoBajaVision, setModoBajaVision] = useState(false);
  const [estadoVisual, setEstadoVisual] = useState(t.visualAlertIdle);
  const [tipoEstadoVisual, setTipoEstadoVisual] = useState('info'); // 'info' | 'exito' | 'alerta'
  const mainRef = useRef(null);

  const enVistaValidador = Boolean(datosQrUrl) || modoValidadorManual;
  const pasoActual = !sesion ? 1 : !certificado ? 2 : 3;

  /**
   * Actualiza el banner visual persistente y dispara vibración háptica en móviles
   * para garantizar retroalimentación multisensorial a personas con hipoacusia o sordera.
   */
  function reportarEventoAccesible(mensaje, tipo = 'info') {
    setEstadoVisual(mensaje);
    setTipoEstadoVisual(tipo);
    dispararVibracion(tipo);
  }

  // Sincroniza el mensaje inicial cuando el usuario cambia de idioma
  useEffect(() => {
    setEstadoVisual(t.visualAlertIdle);
    setTipoEstadoVisual('info');
  }, [idioma, t.visualAlertIdle]);

  // Aplica el tema de Alto Contraste AAA (WCAG 2.2) sobre la raíz del documento
  useEffect(() => {
    if (modoBajaVision) {
      document.documentElement.setAttribute('data-tema', 'baja-vision');
    } else {
      document.documentElement.removeAttribute('data-tema');
    }
  }, [modoBajaVision]);

  /**
   * Retorna al modo Emisor limpiando los parámetros de verificación de la URL
   * sin recargar la página ni perder el estado de la aplicación.
   */
  function salirDeValidador() {
    setDatosQrUrl(null);
    setModoValidadorManual(false);
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    reportarEventoAccesible(t.issuerModeBtn, 'info');
  }

  /**
   * Cierra la sesión institucional actual y limpia el certificado en memoria.
   */
  function cerrarSesion() {
    setCertificado(null);
    setSesion(null);
    reportarEventoAccesible(t.logoutBtn, 'info');
  }

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-row">
          <h1 className="brand-title">
            <span aria-hidden="true">🛡️</span> CertiChain
          </h1>

          {/* Selector de idioma global + Navegación principal */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              aria-label="Seleccionar idioma / Select language"
              className="btn-compact"
              value={idioma}
              onChange={(e) => {
                setIdioma(e.target.value);
                dispararVibracion('info');
              }}
            >
              <option value="es">🇪🇸 ES</option>
              <option value="en">🇺🇸 EN</option>
              <option value="pt">🇧🇷 PT</option>
              <option value="it">🇮🇹 IT</option>
              <option value="fr">🇫🇷 FR</option>
              <option value="de">🇩🇪 DE</option>
            </select>

            {!enVistaValidador ? (
              <button
                type="button"
                className="btn-compact"
                onClick={() => {
                  setModoValidadorManual(true);
                  reportarEventoAccesible(t.validateBtn, 'info');
                }}
              >
                🔍 {t.validateBtn}
              </button>
            ) : (
              <button
                type="button"
                className="btn-compact"
                onClick={salirDeValidador}
              >
                🏛️ {t.issuerModeBtn}
              </button>
            )}

            {sesion && !enVistaValidador && (
              <button
                type="button"
                className="btn-compact"
                onClick={cerrarSesion}
              >
                🚪 {t.logoutBtn}
              </button>
            )}
          </div>
        </div>

        {/* PASO 4: Centro Multimodal de Accesibilidad (Baja Visión + Hipoacusia + Subtítulos en Vivo) */}
        <AccessibilityHub
          idioma={idioma}
          speechLang={t.speechLang}
          modoBajaVision={modoBajaVision}
          onToggleBajaVision={() => {
            setModoBajaVision((prev) => {
              const siguiente = !prev;
              reportarEventoAccesible(
                siguiente ? t.visualAlertThemeOn : t.visualAlertThemeOff,
                'info'
              );
              return siguiente;
            });
          }}
          estadoSistema={estadoVisual}
          tipoEstado={tipoEstadoVisual}
          obtenerTextoPantalla={() => {
            const encabezado = enVistaValidador
              ? t.voiceVerifier
              : t.voiceStep(pasoActual);
            const cuerpo = mainRef.current?.innerText || t.voiceWelcome;
            return `${encabezado} ${cuerpo}`;
          }}
        />

        {/* Barra visual de progreso por pasos (exclusiva del flujo de emisión) */}
        {!enVistaValidador && (
          <nav aria-label="Progreso del certificado" className="stepper-visual">
            <div className={`step-pill ${pasoActual === 1 ? 'activo' : 'completado'}`}>
              {t.step1}
            </div>
            <div
              className={`step-pill ${
                pasoActual === 2 ? 'activo' : pasoActual > 2 ? 'completado' : ''
              }`}
            >
              {t.step2}
            </div>
            <div className={`step-pill ${pasoActual === 3 ? 'activo' : ''}`}>
              {t.step3}
            </div>
          </nav>
        )}
      </header>

      <main ref={mainRef}>
        {enVistaValidador ? (
          <PublicVerifierScreen
            lang={idioma}
            datosUrl={datosQrUrl}
            onVolverInicio={salirDeValidador}
            onNotificarAccesible={reportarEventoAccesible}
          />
        ) : (
          <>
            {pasoActual === 1 && (
              <LoginScreen
                lang={idioma}
                onLogin={(datos) => {
                  setSesion(datos);
                  reportarEventoAccesible(`${t.step1} OK — ${datos.institucion || ''}`, 'exito');
                }}
              />
            )}

            {/* PASO 3: Actualización visual y háptica al generar el certificado SHA-256 */}
            {pasoActual === 2 && (
              <CertificateFormScreen
                lang={idioma}
                sesion={sesion}
                onCertificadoGenerado={(cert) => {
                  setCertificado(cert);
                  reportarEventoAccesible(
                    'SHA-256 + QR generados. Listo para anclar en Solana Devnet.',
                    'exito'
                  );
                }}
              />
            )}

            {pasoActual === 3 && (
              <VerificationScreen
                lang={idioma}
                certificado={certificado}
                onVolver={() => setCertificado(null)}
                onNotificarAccesible={reportarEventoAccesible}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}