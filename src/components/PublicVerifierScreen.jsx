import { useEffect, useState } from 'react';
import { calcularSHA256 } from '../services/cryptoUtils';

const DEVNET_RPC_URL = 'https://api.devnet.solana.com';

export default function PublicVerifierScreen({ datosUrl, onVolverInicio }) {
  const [idCertificado, setIdCertificado] = useState(datosUrl?.id || '');
  const [institucion, setInstitucion] = useState(datosUrl?.institucion || '');
  const [nombre, setNombre] = useState(datosUrl?.nombre || '');
  const [curso, setCurso] = useState(datosUrl?.curso || '');
  const [urlOrigen, setUrlOrigen] = useState(datosUrl?.urlOrigen || '');
  const [fecha, setFecha] = useState(datosUrl?.fecha || '');
  const [hashEsperado, setHashEsperado] = useState(datosUrl?.sha256 || '');
  const [assetAddress, setAssetAddress] = useState(datosUrl?.asset || '');

  const [archivoNombre, setArchivoNombre] = useState('');
  const [hashCalculado, setHashCalculado] = useState('');
  const [resultadoAuditoria, setResultadoAuditoria] = useState(null);
  const [estadoOnChain, setEstadoOnChain] = useState(null);
  const [cargandoOnChain, setCargandoOnChain] = useState(false);

  useEffect(() => {
    if (datosUrl?.asset) {
      consultarCuentaSolana(datosUrl.asset);
    }
  }, [datosUrl]);

  function anunciarResultado(esValido, textoVoz) {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(esValido ? [150, 80, 150] : [500, 150, 500]);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textoVoz);
      utterance.lang = 'es-ES';
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  }

  async function manejarArchivoSubido(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setArchivoNombre(file.name);
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const hashActual = await calcularSHA256(bytes);
    setHashCalculado(hashActual);

    const esperadoLimpio = hashEsperado.trim().toLowerCase();
    if (!esperadoLimpio) {
      setResultadoAuditoria(null);
      return;
    }

    if (hashActual === esperadoLimpio) {
      setResultadoAuditoria('autentico');
      anunciarResultado(
        true,
        `Certificado auténtico confirmado. El archivo ${file.name} coincide al cien por ciento con la huella original emitida por ${institucion || 'la institución'}.`
      );
    } else {
      setResultadoAuditoria('fraude');
      anunciarResultado(
        false,
        `Alerta de fraude. El archivo ${file.name} fue modificado y no coincide con el certificado original.`
      );
    }
  }

  // Consulta directa JSON-RPC a Solana Devnet (0 dependencias, nunca da pantalla blanca)
  async function consultarCuentaSolana(direccionParam) {
    const dir = (direccionParam ?? assetAddress).trim();
    if (!dir) return;

    try {
      setCargandoOnChain(true);
      const res = await fetch(DEVNET_RPC_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getAccountInfo',
          params: [dir, { encoding: 'base64' }],
        }),
      });

      const json = await res.json();
      if (json.error) {
        setEstadoOnChain({
          existe: false,
          mensaje: `Dirección inválida o error RPC: ${json.error.message}`,
        });
        return;
      }

      const value = json.result?.value;
      if (value) {
        setEstadoOnChain({
          existe: true,
          owner: value.owner,
          explorerUrl: `https://explorer.solana.com/address/${dir}?cluster=devnet`,
        });
      } else {
        setEstadoOnChain({
          existe: false,
          mensaje: 'No se encontró registro activo en Solana Devnet para esa dirección.',
        });
      }
    } catch (err) {
      setEstadoOnChain({
        existe: false,
        mensaje: `Error de red al consultar Devnet: ${err.message}`,
      });
    } finally {
      setCargandoOnChain(false);
    }
  }

  return (
    <section className="card" aria-labelledby="titulo-validador-publico">
      <h2 id="titulo-validador-publico">
        <span aria-hidden="true">🔍</span> Validador Público Anti-Fraude
      </h2>
      <p>
        Comprueba sin necesidad de wallet ni cuenta si un certificado PDF o
        imagen es original o fue adulterado.
      </p>

      {hashEsperado ? (
        <div className="alert-visual-info">
          <span className="alert-icon" aria-hidden="true">
            📜
          </span>
          <div>
            <strong>Datos oficiales del Código QR:</strong>
            <br />• <strong>Titular:</strong> {nombre || 'No especificado'}
            <br />• <strong>Curso:</strong> {curso || 'No especificado'}
            <br />• <strong>Emisor:</strong> {institucion || 'Institución'}
            {idCertificado && (
              <>
                <br />• <strong>ID Registro:</strong> {idCertificado}
              </>
            )}
            {fecha && (
              <>
                <br />• <strong>Fecha:</strong>{' '}
                {new Date(fecha).toLocaleDateString('es-ES')}
              </>
            )}
            {urlOrigen && urlOrigen.startsWith('http') && (
              <>
                <br />• <strong>Respaldo original:</strong>{' '}
                <a
                  href={urlOrigen}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--accent-primary)', fontWeight: 800 }}
                >
                  Abrir enlace académico ↗
                </a>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="field-group">
          <label htmlFor="hash-manual">
            Pega el Hash SHA-256 original (si abriste sin escanear QR)
          </label>
          <input
            id="hash-manual"
            type="text"
            placeholder="Ej. 8f434346648f6b96df89dda901c5176b..."
            value={hashEsperado}
            onChange={(e) => {
              setHashEsperado(e.target.value);
              setResultadoAuditoria(null);
            }}
          />
        </div>
      )}

      <div className="field-group">
        <label htmlFor="archivo-auditar">
          📂 Sube el certificado recibido (PDF, PNG o JPG) para auditarlo
        </label>
        <input
          id="archivo-auditar"
          type="file"
          accept=".pdf,image/png,image/jpeg"
          onChange={manejarArchivoSubido}
        />
      </div>

      {resultadoAuditoria === 'autentico' && (
        <div className="alert-success" role="alert">
          <span className="alert-icon" aria-hidden="true">
            ✅
          </span>
          <div>
            <strong>CERTIFICADO AUTÉNTICO (100% ÍNTEGRO)</strong>
            <br />
            El archivo <em>{archivoNombre}</em> no ha sufrido ninguna
            modificación. Su firma matemática SHA-256 coincide exactamente con
            el registro original.
          </div>
        </div>
      )}

      {resultadoAuditoria === 'fraude' && (
        <div className="alert-error" role="alert">
          <span className="alert-icon" aria-hidden="true">
            🚨
          </span>
          <div>
            <strong>ALERTA DE FRAUDE: DOCUMENTO ALTERADO</strong>
            <br />
            El archivo <em>{archivoNombre}</em> fue editado o no corresponde a
            este código QR. Su huella digital no coincide.
          </div>
        </div>
      )}

      {hashCalculado && (
        <div className="field-group">
          <h3>Comparación de Huellas SHA-256</h3>
          <div className="hash-box">
            <strong>Original (QR / Blockchain):</strong>
            <br />
            {hashEsperado || 'Pendiente de ingresar'}
            <br />
            <br />
            <strong>Calculado del archivo subido:</strong>
            <br />
            {hashCalculado}
          </div>
        </div>
      )}

      <div className="solana-box">
        <h3>Verificación en Solana Devnet (Opcional)</h3>
        <div className="field-group">
          <label htmlFor="asset-solana">
            Dirección del Activo NFT / Cuenta PDA en Devnet
          </label>
          <input
            id="asset-solana"
            type="text"
            placeholder="Dirección Base58 en Solana Devnet"
            value={assetAddress}
            onChange={(e) => setAssetAddress(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => consultarCuentaSolana()}
          disabled={cargandoOnChain || !assetAddress.trim()}
        >
          {cargandoOnChain
            ? 'Consultando red Solana...'
            : '⛓️ Verificar registro en Solana Devnet'}
        </button>

        {estadoOnChain?.existe && (
          <div className="alert-success" aria-live="polite">
            <span className="alert-icon" aria-hidden="true">
              ⛓️
            </span>
            <div>
              <strong>Registro confirmado on-chain en Devnet</strong>
              <br />
              Programa propietario: <code>{estadoOnChain.owner}</code>
              <br />
              <a
                href={estadoOnChain.explorerUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--accent-primary)', fontWeight: 800 }}
              >
                Auditar cuenta en Solana Explorer ↗
              </a>
            </div>
          </div>
        )}

        {estadoOnChain && !estadoOnChain.existe && (
          <div className="alert-error" role="alert">
            <span className="alert-icon" aria-hidden="true">
              ⚠️
            </span>
            <span>{estadoOnChain.mensaje}</span>
          </div>
        )}
      </div>

      <button type="button" className="btn-primary" onClick={onVolverInicio}>
        ← Volver al inicio / Emitir certificado
      </button>
    </section>
  );
}