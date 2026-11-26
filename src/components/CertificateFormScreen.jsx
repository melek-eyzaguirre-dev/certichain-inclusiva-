import { useState } from 'react';
import {
  descargarBlobPDF,
  generarCertificadoPDF,
} from '../services/pdfCertificate';

export default function CertificateFormScreen({
  sesion,
  onCertificadoGenerado,
}) {
  // 'emitir' = Institución crea PDF | 'blindar' = Alumno sube título ya obtenido + link
  const [modoOperacion, setModoOperacion] = useState('emitir');

  const [nombre, setNombre] = useState('');
  const [curso, setCurso] = useState('');
  const [urlOrigen, setUrlOrigen] = useState('');
  const [archivoExterno, setArchivoExterno] = useState(null);

  const [error, setError] = useState('');
  const [certificadoListo, setCertificadoListo] = useState(null);

  function vibrarConfirmacion() {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([150, 80, 150]);
    }
  }

  function manejarSeleccionArchivo(e) {
    const file = e.target.files?.[0];
    if (!file) {
      setArchivoExterno(null);
      return;
    }
    setError('');
    setArchivoExterno(file);
  }

  async function manejarProcesamiento(e) {
    e.preventDefault();
    setError('');

    if (nombre.trim().length < 3) {
      setError('Escribe el nombre completo del titular (mínimo 3 letras).');
      return;
    }
    if (curso.trim().length < 3) {
      setError('Escribe el título del curso o carrera (mínimo 3 letras).');
      return;
    }

    // MODO 1: La institución emite un certificado nuevo
    if (modoOperacion === 'emitir') {
      const certificado = generarCertificadoPDF({
        nombre,
        curso,
        emisor: sesion.institucion || sesion.usuario,
      });

      if (urlOrigen.trim()) {
        certificado.metadata.urlOrigen = urlOrigen.trim();
      }
      certificado.metadata.tipoRegistro = 'Emisión Oficial Nueva';

      descargarBlobPDF(certificado.blob, certificado.fileName);
      vibrarConfirmacion();
      setCertificadoListo(certificado);
      return;
    }

    // MODO 2: El alumno blinda un certificado ya obtenido (PDF o imagen + link)
    if (!archivoExterno) {
      setError(
        'Por favor, selecciona el archivo PDF o imagen de tu certificado existente.'
      );
      return;
    }
    if (!urlOrigen.trim() || !urlOrigen.trim().startsWith('http')) {
      setError(
        'Pega el enlace oficial de tu certificado (debe empezar con https://).'
      );
      return;
    }

    try {
      const arrayBuffer = await archivoExterno.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      const idCertificado = `EXT-${Date.now().toString(36).toUpperCase()}`;

      const certificadoExistente = {
        blob: archivoExterno,
        bytes,
        fileName: archivoExterno.name,
        metadata: {
          idCertificado,
          nombre: nombre.trim(),
          curso: curso.trim(),
          emisor: sesion.institucion || sesion.usuario,
          urlOrigen: urlOrigen.trim(),
          tipoRegistro: 'Blindaje de Título Existente (Alumno)',
          fechaIso: new Date().toISOString(),
          fechaLegible: new Date().toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          tamanoBytes: bytes.byteLength,
        },
      };

      vibrarConfirmacion();
      setCertificadoListo(certificadoExistente);
    } catch (err) {
      setError(`No se pudo leer el archivo seleccionado: ${err.message}`);
    }
  }

  return (
    <section className="card" aria-labelledby="titulo-formulario">
      <h2 id="titulo-formulario">
        <span aria-hidden="true">📄</span> Gestión de Certificado
      </h2>
      <p>
        Entidad vinculada: <strong>{sesion.institucion}</strong>. Elige si
        deseas emitir un diploma nuevo o blindar uno que ya obtuviste.
      </p>

      {/* Selector de modalidad (Institución vs Alumno) */}
      <div
        className="a11y-toolbar"
        role="group"
        aria-label="Modalidad de certificación"
      >
        <button
          type="button"
          className="btn-a11y"
          aria-pressed={modoOperacion === 'emitir'}
          onClick={() => {
            setModoOperacion('emitir');
            setCertificadoListo(null);
            setError('');
          }}
        >
          🏛️ Emitir Nuevo
        </button>
        <button
          type="button"
          className="btn-a11y"
          aria-pressed={modoOperacion === 'blindar'}
          onClick={() => {
            setModoOperacion('blindar');
            setCertificadoListo(null);
            setError('');
          }}
        >
          🎓 Blindar Existente
        </button>
      </div>

      {error && (
        <div className="alert-error" role="alert">
          <span className="alert-icon" aria-hidden="true">
            ⚠️
          </span>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={manejarProcesamiento} noValidate className="field-group">
        <div className="field-group">
          <label htmlFor="campo-nombre">👤 Nombre completo del alumno</label>
          <input
            id="campo-nombre"
            type="text"
            autoComplete="name"
            placeholder="Ej. Julieta Fernanda Eyzaguirre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label htmlFor="campo-curso">🎓 Título del curso o certificación</label>
          <input
            id="campo-curso"
            type="text"
            placeholder="Ej. Ciberseguridad y Desarrollo Blockchain"
            value={curso}
            onChange={(e) => setCurso(e.target.value)}
          />
        </div>

        {modoOperacion === 'blindar' && (
          <div className="field-group">
            <label htmlFor="campo-archivo">
              📎 Sube tu certificado original (PDF, PNG o JPG)
            </label>
            <input
              id="campo-archivo"
              type="file"
              accept=".pdf,image/png,image/jpeg"
              onChange={manejarSeleccionArchivo}
            />
          </div>
        )}

        <div className="field-group">
          <label htmlFor="campo-url-origen">
            🔗{' '}
            {modoOperacion === 'blindar'
              ? 'Link oficial del certificado (Obligatorio)'
              : 'Link de respaldo académico (Opcional)'}
          </label>
          <input
            id="campo-url-origen"
            type="url"
            placeholder="https://www.udemy.com/certificate/UC-..."
            value={urlOrigen}
            onChange={(e) => setUrlOrigen(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-primary">
          {modoOperacion === 'emitir'
            ? '📥 Generar y Descargar PDF Oficial'
            : '🛡️ Calcular Huella Digital de mi Título'}
        </button>
      </form>

      {certificadoListo && (
        <div className="alert-success" aria-live="polite">
          <span className="alert-icon" aria-hidden="true">
            ✅
          </span>
          <div>
            <strong>
              {modoOperacion === 'emitir'
                ? '¡Diploma PDF generado!'
                : '¡Archivo original leído con éxito!'}
            </strong>
            <br />
            Archivo: {certificadoListo.fileName} (
            {(certificadoListo.metadata.tamanoBytes / 1024).toFixed(1)} KB).
          </div>
        </div>
      )}

      {certificadoListo && (
        <>
          {modoOperacion === 'emitir' && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                descargarBlobPDF(
                  certificadoListo.blob,
                  certificadoListo.fileName
                )
              }
            >
              🔄 Volver a descargar PDF
            </button>
          )}

          <button
            type="button"
            className="btn-primary"
            onClick={() => onCertificadoGenerado(certificadoListo)}
          >
            🔐 Continuar a Hash SHA-256, QR y Solana →
          </button>
        </>
      )}
    </section>
  );
}