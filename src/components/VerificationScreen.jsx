import { useEffect, useState } from 'react';
import { calcularSHA256, generarQRVerificacion } from '../services/cryptoUtils';
import { descargarBlobPDF } from '../services/pdfCertificate';
import {
  anclarHashEnMetaplexNFT,
  conectarBilleteraDevnet,
  construirMetadataMetaplex,
  verificarConexionDevnet,
} from '../services/solanaMetaplex';

export default function VerificationScreen({ certificado, onVolver }) {
  const [sha256, setSha256] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [copiado, setCopiado] = useState(false);
  const [errorCrypto, setErrorCrypto] = useState('');

  // Estados de integración Solana Devnet + Metaplex
  const [estadoRpc, setEstadoRpc] = useState(null);
  const [walletInfo, setWalletInfo] = useState(null);
  const [metadataUri, setMetadataUri] = useState('');
  const [estadoSolana, setEstadoSolana] = useState('');
  const [errorSolana, setErrorSolana] = useState('');
  const [mintResult, setMintResult] = useState(null);
  const [cargandoSolana, setCargandoSolana] = useState(false);

  useEffect(() => {
    let activo = true;

    async function procesarCertificado() {
      try {
        setErrorCrypto('');
        const hash = await calcularSHA256(certificado.bytes);
        const qr = await generarQRVerificacion({
          sha256: hash,
          metadata: certificado.metadata,
        });

        if (activo) {
          setSha256(hash);
          setQrUrl(qr.dataUrl);
        }
      } catch (err) {
        if (activo) {
          setErrorCrypto(err.message || 'No se pudo calcular el hash SHA-256.');
        }
      }
    }

    procesarCertificado();
    return () => {
      activo = false;
    };
  }, [certificado]);

  async function copiarHash() {
    if (!sha256) return;
    await navigator.clipboard.writeText(sha256);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  }

  async function probarDevnet() {
    try {
      setCargandoSolana(true);
      setErrorSolana('');
      const info = await verificarConexionDevnet();
      setEstadoRpc(info);
      setEstadoSolana(
        `Conectado a Solana Devnet (Slot #${info.slotActual}, versión ${info.versionSolana}).`
      );
    } catch (err) {
      setErrorSolana(`Error al consultar Solana Devnet: ${err.message}`);
    } finally {
      setCargandoSolana(false);
    }
  }

  async function conectarWallet() {
    try {
      setCargandoSolana(true);
      setErrorSolana('');
      const info = await conectarBilleteraDevnet();
      setWalletInfo(info);
      setEstadoSolana(
        `Billetera conectada (${info.publicKey.slice(0, 6)}...${info.publicKey.slice(-4)}) · Saldo: ${info.saldoSol.toFixed(4)} SOL`
      );
    } catch (err) {
      setErrorSolana(err.message);
    } finally {
      setCargandoSolana(false);
    }
  }

  async function ejecutarAnclajeMetaplex() {
    try {
      setCargandoSolana(true);
      setErrorSolana('');
      const resultado = await anclarHashEnMetaplexNFT({
        walletProvider: walletInfo?.provider,
        metadataUri: metadataUri.trim(),
        sha256,
        metadata: certificado.metadata,
      });
      setMintResult(resultado);
      setEstadoSolana('¡Hash anclado exitosamente en NFT Metaplex Core en Devnet!');
    } catch (err) {
      setErrorSolana(err.message || 'Error al crear el NFT Metaplex en Devnet.');
    } finally {
      setCargandoSolana(false);
    }
  }

  const metadataMetaplex = sha256
    ? construirMetadataMetaplex({ sha256, metadata: certificado.metadata })
    : null;

  return (
    <section className="card" aria-labelledby="titulo-verificacion">
      <h2 id="titulo-verificacion">Huella SHA-256 y Código QR</h2>
      <p>
        Certificado de <strong>{certificado.metadata.nombre}</strong> —{' '}
        <strong>{certificado.metadata.curso}</strong>
      </p>

      {errorCrypto && (
        <div className="alert-error" role="alert">
          {errorCrypto}
        </div>
      )}

      {sha256 && (
        <>
          <div className="field-group">
            <h3>Hash SHA-256 del PDF</h3>
            <div className="hash-box" aria-label="Hash SHA-256 del certificado">
              {sha256}
            </div>
            <button type="button" className="btn-secondary" onClick={copiarHash}>
              {copiado ? 'Hash copiado al portapapeles' : 'Copiar hash SHA-256'}
            </button>
          </div>

          {qrUrl && (
            <div className="qr-container">
              <img
                src={qrUrl}
                alt={`Código QR de verificación del certificado con hash ${sha256}`}
              />
              <span className="qr-caption">
                Escanea para verificar el certificado y su hash SHA-256
              </span>
            </div>
          )}

          <button
            type="button"
            className="btn-secondary"
            onClick={() => descargarBlobPDF(certificado.blob, certificado.fileName)}
          >
            Descargar PDF nuevamente
          </button>
        </>
      )}

      {/* Sección preparada para Solana Devnet + Metaplex */}
      <div className="solana-box" aria-labelledby="titulo-solana">
        <h3 id="titulo-solana">Integración Solana Devnet + Metaplex</h3>
        <p>
          Prepara y ancla este hash SHA-256 dentro de un NFT{' '}
          <strong>Metaplex Core</strong> en la red de pruebas Devnet.
        </p>

        <button
          type="button"
          className="btn-secondary"
          onClick={probarDevnet}
          disabled={cargandoSolana}
        >
          1. Probar conexión a Solana Devnet
        </button>

        <button
          type="button"
          className="btn-secondary"
          onClick={conectarWallet}
          disabled={cargandoSolana}
        >
          2. Conectar billetera (Phantom / Solflare)
        </button>

        <div className="field-group">
          <label htmlFor="campo-uri">
            3. URI JSON de metadata (IPFS / Arweave)
          </label>
          <input
            id="campo-uri"
            type="url"
            placeholder="https://arweave.net/... o ipfs://..."
            value={metadataUri}
            onChange={(e) => setMetadataUri(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={ejecutarAnclajeMetaplex}
          disabled={cargandoSolana || !sha256}
        >
          4. Anclar hash en NFT Metaplex (Devnet)
        </button>

        {estadoSolana && (
          <div className="alert-success" aria-live="polite">
            {estadoSolana}
          </div>
        )}

        {errorSolana && (
          <div className="alert-error" role="alert">
            {errorSolana}
          </div>
        )}

        {estadoRpc && (
          <p>
            RPC activo: <code>{estadoRpc.rpc}</code>
          </p>
        )}

        {mintResult && (
          <div className="alert-success">
            NFT creado: <strong>{mintResult.assetAddress}</strong>
            <br />
            <a
              href={mintResult.explorerUrl}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#FFD600', fontWeight: 800 }}
            >
              Ver transacción en Solana Explorer (Devnet)
            </a>
          </div>
        )}

        {metadataMetaplex && (
          <details>
            <summary style={{ cursor: 'pointer', fontWeight: 700 }}>
              Ver payload JSON preparado para Metaplex
            </summary>
            <pre className="code-preview">
              {JSON.stringify(metadataMetaplex, null, 2)}
            </pre>
          </details>
        )}
      </div>

      <button type="button" className="btn-secondary" onClick={onVolver}>
        Crear otro certificado
      </button>
    </section>
  );
}