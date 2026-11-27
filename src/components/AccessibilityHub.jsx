import { useEffect, useState } from 'react';

export function dispararVibracion(tipo = 'info') {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  const patrones = {
    info: [80],                  // Toque corto: cambio de paso o idioma
    exito: [120, 60, 120],       // Doble pulso: certificado validado o firmado en Solana
    alerta: [250, 100, 250, 100, 250], // Triple pulso largo: documento alterado / error
  };
  navigator.vibrate(patrones[tipo] || patrones.info);
}

export default function AccessibilityHub({
  idioma = 'es',
  speechLang = 'es-ES',
  modoBajaVision,
  onToggleBajaVision,
  estadoSistema,
  tipoEstado = 'info', // 'info' | 'exito' | 'alerta'
  obtenerTextoPantalla,
}) {
  const [leyendo, setLeyendo] = useState(false);
  const [subtituloEnVivo, setSubtituloEnVivo] = useState('');
  const [escalaFuente, setEscalaFuente] = useState(100);

  // Escalado de tipografía para Baja Visión (100% a 130%)
  useEffect(() => {
    document.documentElement.style.fontSize = `${escalaFuente}%`;
  }, [escalaFuente]);

  // Detener voz si cambia el estado o se desmonta
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function manejarLecturaYSubtitulos() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSubtituloEnVivo('Tu navegador no soporta síntesis de voz, pero puedes leer este panel.');
      return;
    }

    if (leyendo) {
      window.speechSynthesis.cancel();
      setLeyendo(false);
      setSubtituloEnVivo('');
      dispararVibracion('info');
      return;
    }

    const texto = obtenerTextoPantalla();
    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = speechLang;
    utterance.rate = 0.95;

    // Actualiza la transcripción visual palabra por palabra / frase mientras habla
    utterance.onboundary = (event) => {
      const fragmento = texto.slice(event.charIndex, event.charIndex + 110);
      setSubtituloEnVivo(fragmento + (texto.length > event.charIndex + 110 ? '...' : ''));
    };

    utterance.onstart = () => {
      setLeyendo(true);
      setSubtituloEnVivo(texto.slice(0, 110) + (texto.length > 110 ? '...' : ''));
      dispararVibracion('info');
    };

    utterance.onend = () => {
      setLeyendo(false);
      setSubtituloEnVivo('');
    };

    utterance.onerror = () => {
      setLeyendo(false);
      setSubtituloEnVivo('');
    };

    window.speechSynthesis.speak(utterance);
  }

  const iconosEstado = {
    info: '🧏',
    exito: '✅',
    alerta: '🚨',
  };

  return (
    <section
      aria-label="Centro de Accesibilidad Universal"
      style={{
        marginTop: '10px',
        padding: '12px',
        borderRadius: '10px',
        border: '2px solid currentColor',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      {/* Fila 1: Controles de Discapacidad Visual y Baja Visión */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          type="button"
          className="btn-a11y"
          onClick={() => {
            onToggleBajaVision();
            dispararVibracion('info');
          }}
          aria-pressed={modoBajaVision}
        >
          {modoBajaVision ? '👁️ Alto Contraste ON' : '🎨 Vista Baja Visión'}
        </button>

        <button
          type="button"
          className="btn-a11y"
          onClick={() => {
            setEscalaFuente((prev) => Math.min(prev + 10, 130));
            dispararVibracion('info');
          }}
          aria-label="Aumentar tamaño de letra"
        >
          🔍 A+
        </button>

        <button
          type="button"
          className="btn-a11y"
          onClick={() => {
            setEscalaFuente(100);
            dispararVibracion('info');
          }}
          aria-label="Restablecer tamaño de letra"
        >
          ↺ 100%
        </button>

        <button
          type="button"
          className="btn-a11y"
          onClick={manejarLecturaYSubtitulos}
          aria-pressed={leyendo}
        >
          {leyendo ? '⏹️ Detener Voz y Subtítulos' : '🔊 Escuchar + Subtítulos'}
        </button>
      </div>

      {/* Fila 2: Banner Visual Persistente (Hipoacusia / Sordera / No hablantes) */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{
          padding: '10px 14px',
          borderRadius: '8px',
          borderLeft: '6px solid currentColor',
          backgroundColor: 'rgba(128, 128, 128, 0.12)',
          fontWeight: 700,
          fontSize: '0.95rem',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <span style={{ fontSize: '1.4rem' }} aria-hidden="true">
          {iconosEstado[tipoEstado]}
        </span>
        <span>{estadoSistema}</span>
      </div>

      {/* Fila 3: Transcripción Visual / Subtítulos en Vivo (cuando Escuchar está activo) */}
      {subtituloEnVivo && (
        <div
          aria-live="off"
          style={{
            padding: '10px 14px',
            borderRadius: '8px',
            backgroundColor: '#000000',
            color: '#FFD700',
            fontWeight: 600,
            fontSize: '1rem',
            letterSpacing: '0.3px',
          }}
        >
          💬 <strong>Subtítulos en vivo:</strong> {subtituloEnVivo}
        </div>
      )}
    </section>
  );
}