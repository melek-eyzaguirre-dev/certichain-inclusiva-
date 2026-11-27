import { useState } from 'react';
import { translations } from '../i18n/translations';

export default function PublicVerifierScreen({
  lang = 'es',
  datosUrl,
  onVolverInicio,
  onNotificarAccesible,
}) {
  const t = (translations[lang] || translations.es).publicVerifier;
  const [archivoNombre, setArchivoNombre] = useState('');
  const [hashArchivoSubido, setHashArchivoSubido] = useState('');
  const [estadoAuditoria, setEstadoAuditoria] = useState(null); // 'ok' | 'tampered' | null

  async function auditarArchivo(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setArchivoNombre(file.name);

    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashHex = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    setHashArchivoSubido(hashHex);

    if (datosUrl?.sha256) {
      const coincide =
        hashHex.toLowerCase() === datosUrl.sha256.trim().toLowerCase();
      setEstadoAuditoria(coincide ? 'ok' : 'tampered');
      onNotificarAccesible?.(
        coincide ? t.authenticTitle : t.tamperedTitle,
        coincide ? 'exito' : 'alerta'
      );
    } else {
      setEstadoAuditoria('ok');
      onNotificarAccesible?.(t.authenticTitle, 'exito');
    }
  }

  return (
    <section className="card-screen">
      <h2>🔍 {t.title}</h2>
      <p>{t.subtitle}</p>

      <div className="qr-data-card">
        <h3>📜 {t.qrBoxTitle}</h3>
        <ul>
          <li>
            <strong>{t.holderLabel}</strong>{' '}
            {datosUrl?.nombre || t.notSpecified}
          </li>
          <li>
            <strong>{t.courseLabel}</strong>{' '}
            {datosUrl?.curso || t.notSpecified}
          </li>
          <li>
            <strong>{t.issuerLabel}</strong>{' '}
            {datosUrl?.institucion || t.notSpecified}
          </li>
          {datosUrl?.id && (
            <li>
              <strong>{t.recordIdLabel}</strong> {datosUrl.id}
            </li>
          )}
          {datosUrl?.fecha && (
            <li>
              <strong>{t.dateLabel}</strong> {datosUrl.fecha}
            </li>
          )}
        </ul>
      </div>

      <div style={{ marginTop: '14px' }}>
        <p>
          <strong>📂 {t.uploadTitle}</strong>
        </p>
        <label className="btn-compact" style={{ display: 'inline-block' }}>
          {t.selectFileBtn}
          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={auditarArchivo}
            style={{ display: 'none' }}
          />
        </label>
        {archivoNombre && (
          <span style={{ marginLeft: '8px' }}>{archivoNombre}</span>
        )}
      </div>

      {estadoAuditoria === 'ok' && (
        <div className="status-ok" style={{ marginTop: '12px' }}>
          ✅ <strong>{t.authenticTitle}</strong>
          <p>
            <em>{archivoNombre}</em> {t.authenticDesc}
          </p>
        </div>
      )}

      {estadoAuditoria === 'tampered' && (
        <div className="status-err" style={{ marginTop: '12px' }}>
          🚨 <strong>{t.tamperedTitle}</strong>
          <p>{t.tamperedDesc}</p>
        </div>
      )}

      {(datosUrl?.sha256 || hashArchivoSubido) && (
        <div style={{ marginTop: '14px' }}>
          <h3>{t.hashCompareTitle}</h3>
          {datosUrl?.sha256 && (
            <div className="hash-box">
              <strong>{t.originalHashLabel}</strong>
              <div>{datosUrl.sha256}</div>
            </div>
          )}
          {hashArchivoSubido && (
            <div className="hash-box" style={{ marginTop: '8px' }}>
              <strong>{t.uploadedHashLabel}</strong>
              <div>{hashArchivoSubido}</div>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        className="btn-compact"
        style={{ marginTop: '14px' }}
        onClick={onVolverInicio}
      >
        {t.backHomeBtn}
      </button>
    </section>
  );
}