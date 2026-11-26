import { jsPDF } from 'jspdf';

function limpiarParaArchivo(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Genera un certificado PDF en memoria y devuelve sus bytes exactos.
 * @param {{ nombre: string, curso: string, emisor?: string }} datos
 */
export function generarCertificadoPDF({ nombre, curso, emisor = 'CertiChain Academia' }) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const ancho = doc.internal.pageSize.getWidth();
  const alto = doc.internal.pageSize.getHeight();
  const fechaIso = new Date().toISOString();
  const fechaLegible = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const idCertificado = `CERT-${Date.now().toString(36).toUpperCase()}`;

  // Marco formal del certificado
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, ancho, alto, 'F');

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(2.5);
  doc.rect(12, 12, ancho - 24, alto - 24);

  doc.setDrawColor(217, 119, 6);
  doc.setLineWidth(0.8);
  doc.rect(16, 16, ancho - 32, alto - 32);

  // Encabezado
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(71, 85, 105);
  doc.text(emisor.toUpperCase(), ancho / 2, 38, { align: 'center' });

  doc.setFontSize(30);
  doc.setTextColor(15, 23, 42);
  doc.text('CERTIFICADO DE FINALIZACIÓN', ancho / 2, 58, { align: 'center' });

  // Texto principal
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(15);
  doc.setTextColor(51, 65, 85);
  doc.text('Se otorga el presente certificado a:', ancho / 2, 82, { align: 'center' });

  // Nombre del estudiante
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(15, 23, 42);
  doc.text(nombre.trim(), ancho / 2, 102, { align: 'center', maxWidth: ancho - 60 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(15);
  doc.setTextColor(51, 65, 85);
  doc.text('Por haber completado satisfactoriamente el curso:', ancho / 2, 124, {
    align: 'center',
  });

  // Título del curso
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  doc.setTextColor(180, 83, 9);
  doc.text(curso.trim(), ancho / 2, 142, { align: 'center', maxWidth: ancho - 60 });

  // Pie de página con metadatos verificables
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(71, 85, 105);
  doc.text(`Fecha de emisión: ${fechaLegible}`, 30, 178);
  doc.text(`Código interno: ${idCertificado}`, ancho - 30, 178, { align: 'right' });

  const arrayBuffer = doc.output('arraybuffer');
  const bytes = new Uint8Array(arrayBuffer);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const fileName = `certificado-${limpiarParaArchivo(nombre) || 'estudiante'}.pdf`;

  return {
    blob,
    bytes,
    fileName,
    metadata: {
      idCertificado,
      nombre: nombre.trim(),
      curso: curso.trim(),
      emisor,
      fechaIso,
      fechaLegible,
      tamanoBytes: bytes.byteLength,
    },
  };
}

export function descargarBlobPDF(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = fileName;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}