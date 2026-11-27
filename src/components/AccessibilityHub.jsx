import { useEffect, useState } from 'react';

const a11yLabels = {
  es: {
    lowVisionOn: '👁️ Tema Baja Visión (ON)',
    lowVisionOff: '🎨 Tema Baja Visión',
    proTheme: '💼 Tema Profesional',
    listenStart: '🔊 Escuchar Pantalla',
    listenStop: '⏹️ Detener Lectura',
    liveCaptions: '💬 Subtítulos en vivo:',
    noSpeech: 'Tu navegador no soporta síntesis de voz.',
  },
  en: {
    lowVisionOn: '👁️ Low Vision Theme (ON)',
    lowVisionOff: '🎨 Low Vision Theme',
    proTheme: '💼 Professional Theme',
    listenStart: '🔊 Listen on Screen',
    listenStop: '⏹️ Stop Listening',
    liveCaptions: '💬 Live Subtitles:',
    noSpeech: 'Your browser does not support text-to-speech.',
  },
  pt: {
    lowVisionOn: '👁️ Tema Baixa Visão (ON)',
    lowVisionOff: '🎨 Tema Baixa Visão',
    proTheme: '💼 Tema Profissional',
    listenStart: '🔊 Ouvir na Tela',
    listenStop: '⏹️ Parar Leitura',
    liveCaptions: '💬 Legendas ao vivo:',
    noSpeech: 'Seu navegador não suporta síntese de voz.',
  },
  it: {
    lowVisionOn: '👁️ Tema Ipovedenti (ON)',
    lowVisionOff: '🎨 Tema Ipovedenti',
    proTheme: '💼 Tema Professionale',
    listenStart: '🔊 Ascolta sullo Schermo',
    listenStop: '⏹️ Ferma Lettura',
    liveCaptions: '💬 Sottotitoli dal vivo:',
    noSpeech: 'Il tuo browser non supporta la sintesi vocale.',
  },
  fr: {
    lowVisionOn: '👁️ Thème Basse Vision (ON)',
    lowVisionOff: '🎨 Thème Basse Vision',
    proTheme: '💼 Thème Professionnel',
    listenStart: "🔊 Écouter l'Écran",
    listenStop: '⏹️ Arrêter la Lecture',
    liveCaptions: '💬 Sous-titres en direct :',
    noSpeech: 'Votre navigateur ne supporte pas la synthèse vocale.',
  },
  de: {
    lowVisionOn: '👁️ Sehbehinderten-Design (AN)',
    lowVisionOff: '🎨 Sehbehinderten-Design',
    proTheme: '💼 Professionelles Design',
    listenStart: '🔊 Bildschirm Vorlesen',
    listenStop: '⏹️ Vorlesen Stoppen',
    liveCaptions: '💬 Live-Untertitel:',
    noSpeech: 'Ihr Browser unterstützt keine Sprachausgabe.',
  },
};

export function dispararVibracion(tipo = 'info') {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  const patrones = {
    info: [80],
    exito: [120, 60, 120],
    alerta: [250, 100, 250, 100, 250],
  };
  navigator.vibrate(patrones[tipo] || patrones.info);
}

export default function AccessibilityHub({
  idioma = 'es',
  speechLang = 'es-ES',
  modoBajaVision,
  onToggleBajaVision,
  estadoSistema,
  tipoEstado = 'info',
  obtenerTextoPantalla,
}) {
  const labels = a11yLabels[idioma] || a11yLabels.es;
  const [leyendo, setLeyendo] = useState(false);
  const [subtituloEnVivo, setSubtituloEnVivo] = useState('');
  const [escalaFuente, setEscalaFuente] = useState(100);

  useEffect(() => {
    document.documentElement.style.fontSize = `${escalaFuente}%`;
  }, [escalaFuente]);

  // Detiene la voz y limpia subtítulos si el usuario cambia de idioma
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setLeyendo(false);
    setSubtituloEnVivo('');
  }, [idioma]);

  function manejarLecturaYSubtitulos() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSubtituloEnVivo(labels.noSpeech);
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

    utterance.onboundary = (event) => {
      const fragmento = texto.slice(event.charIndex, event.charIndex + 115);
      setSubtituloEnVivo(
        fragmento + (texto.length > event.charIndex + 115 ? '...' : '')
      );
    };

    utterance.onstart = () => {
      setLeyendo(true);
      setSubtituloEnVivo(texto.slice(0, 115) + (texto.length > 115 ? '...' : ''));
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
      aria-label="Universal Accessibility Hub"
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
          {modoBajaVision ? labels.proTheme : labels.lowVisionOff}
        </button>

        <button
          type="button"
          className="btn-a11y"
          onClick={() => {
            setEscalaFuente((prev) => Math.min(prev + 10, 130));
            dispararVibracion('info');
          }}
          aria-label="Increase font size"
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
          aria-label="Reset font size"
        >
          ↺ 100%
        </button>

        <button
          type="button"
          className="btn-a11y"
          onClick={manejarLecturaYSubtitulos}
          aria-pressed={leyendo}
        >
          {leyendo ? labels.listenStop : labels.listenStart}
        </button>
      </div>

      {/* Banner Visual Persistente (Hipoacusia / Deaf & HoH) */}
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

      {/* Subtítulos / Transcripción en Vivo en el idioma activo */}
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
          <strong>{labels.liveCaptions}</strong> {subtituloEnVivo}
        </div>
      )}
    </section>
  );
}