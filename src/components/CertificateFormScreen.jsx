import { useState } from 'react';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { translations } from '../i18n/translations';

async function calcularSha256Buffer(arrayBuffer) {
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function CertificateFormScreen({
  lang = 'es',
  sesion,
  onCertificadoGenerado,
}) {
  const t = (translations[lang] || translations.es).form;
  const [modo, setModo] = useState('nuevo');
  const [nombre, setNombre] = useState('Melek Eyzaguirre Arenas');
  const [curso, setCurso] = useState('Blockchain con Solana');
  const [urlOrigen, setUrlOrigen] = useState('');

  async function generarCertificado(e) {
    e.preventDefault();
    const id = `CERT-${Date.now().toString(36).toUpperCase()}`;
    const fecha = new Date().toLocaleDateString('es-CL');
    const institucion = sesion?.institucion || 'Institución';

    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.setFontSize(24);
    doc.text(institucion.toUpperCase(), 148, 40, { align: 'center' });
    doc.setFontSize(18);
    doc.text(nombre, 148, 75, { align: 'center' });
    doc.setFontSize(15);
    doc.text(curso, 148, 95, { align: 'center' });
    doc.setFontSize(11);
    doc.text(`ID: ${id} | Date: ${fecha}`, 148, 115, { align: 'center' });

    const pdfBuffer = doc.output('arraybuffer');
    const sha256 = await calcularSha256Buffer(pdfBuffer);

    const baseUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://certichain.jufeyzar.cl/';

    const verifyUrl = `${baseUrl}?modo=verificar&id=${encodeURIComponent(
      id
    )}&institucion=${encodeURIComponent(
      institucion
    )}&nombre=${encodeURIComponent(nombre)}&curso=${encodeURIComponent(
      curso
    )}&fecha=${encodeURIComponent(fecha)}&sha256=${sha256}&lang=${lang}`;

    const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 260, margin: 1 });
    doc.addImage(qrDataUrl, 'PNG', 123, 128, 50, 50);

    const finalBuffer = doc.output('arraybuffer');
    const finalSha256 = await calcularSha256Buffer(finalBuffer);

    const nombreArchivo = `certificado-${nombre
      .toLowerCase()
      .replace(/\s+/g, '-')}.pdf`;
    doc.save(nombreArchivo);

    onCertificadoGenerado({
      id,
      institucion,
      nombre,
      curso,
      urlOrigen,
      fecha,
      sha256: finalSha256,
      verifyUrl,
      qrDataUrl,
      pdfDataUri: doc.output('datauristring'),
      nombreArchivo,
    });
  }

  return (
    <section className="card-screen">
      <h2>📄 {t.title}</h2>
      <p>
        {t.linkedEntity} <strong>{sesion?.institucion}</strong>. {t.subtitle}
      </p>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <button
          type="button"
          className={modo === 'nuevo' ? 'btn-primary' : 'btn-compact'}
          onClick={() => setModo('nuevo')}
        >
          🏛️ {t.modeNew}
        </button>
        <button
          type="button"
          className={modo === 'existente' ? 'btn-primary' : 'btn-compact'}
          onClick={() => setModo('existente')}
        >
          🎓 {t.modeExisting}
        </button>
      </div>

      <form onSubmit={generarCertificado} className="form-stack">
        <label>
          <strong>👤 {t.studentLabel}</strong>
          <input
            type="text"
            required
            placeholder={t.studentPlaceholder}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </label>

        <label>
          <strong>🎓 {t.courseLabel}</strong>
          <input
            type="text"
            required
            placeholder={t.coursePlaceholder}
            value={curso}
            onChange={(e) => setCurso(e.target.value)}
          />
        </label>

        <label>
          <strong>🔗 {t.linkLabel}</strong>
          <input
            type="url"
            placeholder={t.linkPlaceholder}
            value={urlOrigen}
            onChange={(e) => setUrlOrigen(e.target.value)}
          />
        </label>

        <button type="submit" className="btn-primary">
          📥 {t.submitBtn}
        </button>
      </form>
    </section>
  );
}