import QRCode from 'qrcode';

/**
 * Calcula el hash SHA-256 hexadecimal de un Uint8Array o ArrayBuffer.
 */
export async function calcularSHA256(bytes) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Tu navegador no soporta Web Crypto API (SHA-256).');
  }

  const hashBuffer = await window.crypto.subtle.digest('SHA-256', bytes);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Genera una URL verificable con los datos del certificado y dibuja su QR de alto contraste.
 */
export async function generarQRVerificacion({ sha256, metadata, assetAddress = '' }) {
  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://certichain.app/';

  const params = new URLSearchParams({
    modo: 'verificar',
    id: metadata.idCertificado || '',
    institucion: metadata.emisor || '',
    nombre: metadata.nombre || '',
    curso: metadata.curso || '',
    fecha: metadata.fechaIso || '',
    sha256,
  });

  if (metadata.urlOrigen) {
    params.set('urlOrigen', metadata.urlOrigen);
  }
  if (assetAddress) {
    params.set('asset', assetAddress);
  }

  const verificationUrl = `${baseUrl}?${params.toString()}`;

  const dataUrl = await QRCode.toDataURL(verificationUrl, {
    width: 320,
    margin: 4,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
  });

  return { payload: verificationUrl, verificationUrl, dataUrl };
}