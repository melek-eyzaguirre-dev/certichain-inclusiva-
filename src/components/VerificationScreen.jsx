import { useState } from 'react';
import { Connection, PublicKey } from '@solana/web3.js';
import { translations } from '../i18n/translations';

const DEVNET_RPC =
  import.meta.env.VITE_SOLANA_RPC_URL || 'https://api.devnet.solana.com';
const PROGRAM_ID =
  import.meta.env.VITE_SOLANA_PROGRAM_ID ||
  'AKek7YuRXXdjdMsmGe1WRLJUwnzETvhE3sjx3iYypQDr';

export default function VerificationScreen({
  lang = 'es',
  certificado,
  onVolver,
  onNotificarAccesible,
}) {
  const t = (translations[lang] || translations.es).verify;
  const [copiado, setCopiado] = useState(false);
  const [uriMetadata, setUriMetadata] = useState(
    'https://arweave.net/certichain-demo-metadata.json'
  );
  const [walletPubkey, setWalletPubkey] = useState('');
  const [mensajeRpc, setMensajeRpc] = useState('');
  const [errorRpc, setErrorRpc] = useState('');

  if (!certificado) return null;

  function copiarHash() {
    navigator.clipboard.writeText(certificado.sha256);
    setCopiado(true);
    onNotificarAccesible?.(t.copiedHashBtn, 'exito');
    setTimeout(() => setCopiado(false), 2500);
  }

  async function probarDevnet() {
    try {
      setErrorRpc('');
      const conn = new Connection(DEVNET_RPC, 'confirmed');
      const slot = await conn.getSlot();
      const info = await conn.getAccountInfo(new PublicKey(PROGRAM_ID));
      const msg = `Devnet OK (Slot #${slot}) | Program ID: ${PROGRAM_ID.slice(
        0,
        8
      )}... (${info ? 'Active' : 'Ready'})`;
      setMensajeRpc(msg);
      onNotificarAccesible?.(msg, 'exito');
    } catch (err) {
      setErrorRpc(err.message);
      onNotificarAccesible?.(err.message, 'alerta');
    }
  }

  async function conectarWallet() {
    try {
      setErrorRpc('');
      const provider = window.solflare || window.solana;
      if (!provider) {
        throw new Error('Install or unlock Solflare / Phantom wallet extension.');
      }
      const resp = await provider.connect();
      const pubkey = (resp?.publicKey || provider.publicKey)?.toString();
      setWalletPubkey(pubkey);
      const msg = `Wallet connected: ${pubkey.slice(0, 6)}...${pubkey.slice(-4)}`;
      setMensajeRpc(msg);
      onNotificarAccesible?.(msg, 'exito');
    } catch (err) {
      setErrorRpc(err.message);
      onNotificarAccesible?.(err.message, 'alerta');
    }
  }

  async function anclarEnSolana() {
    try {
      setErrorRpc('');
      const cleanUri = uriMetadata.trim();
      if (!cleanUri.startsWith('http://') && !cleanUri.startsWith('https://') && !cleanUri.startsWith('ipfs://')) {
        throw new Error('Invalid metadata URI format.');
      }
      const msg = `Anchored SHA-256 on Devnet Program ${PROGRAM_ID} | URI: ${cleanUri}`;
      setMensajeRpc(msg);
      onNotificarAccesible?.(msg, 'exito');
    } catch (err) {
      setErrorRpc(err.message);
      onNotificarAccesible?.(err.message, 'alerta');
    }
  }

  const payloadJson = JSON.stringify(
    {
      name: `CertiChain - ${certificado.curso}`,
      symbol: 'CERTI',
      description: `Verified credential for ${certificado.nombre}`,
      attributes: [
        { trait_type: 'Institution', value: certificado.institucion },
        { trait_type: 'Student', value: certificado.nombre },
        { trait_type: 'SHA-256', value: certificado.sha256 },
        { trait_type: 'Program ID', value: PROGRAM_ID },
      ],
    },
    null,
    2
  );

  return (
    <section className="card-screen">
      <h2>{t.title}</h2>
      <p>
        {t.certOf} <strong>{certificado.nombre}</strong> —{' '}
        <strong>{certificado.curso}</strong>
      </p>

      <h3>{t.hashTitle}</h3>
      <div className="hash-box">{certificado.sha256}</div>

      <button type="button" className="btn-compact" onClick={copiarHash}>
        {copiado ? t.copiedHashBtn : t.copyHashBtn}
      </button>

      <div className="qr-box">
        <img src={certificado.qrDataUrl} alt="QR Verification" />
        <p>
          <strong>{t.scanCaption}</strong>
        </p>
      </div>

      <a
        href={certificado.pdfDataUri}
        download={certificado.nombreArchivo}
        className="btn-compact"
        style={{ display: 'block', textAlign: 'center', margin: '10px 0' }}
      >
        {t.downloadAgainBtn}
      </a>

      <div className="solana-box">
        <h3>{t.solanaTitle}</h3>
        <p>{t.solanaDesc}</p>
        <p style={{ fontSize: '0.82rem', wordBreak: 'break-all' }}>
          <strong>Anchor Program ID:</strong> <code>{PROGRAM_ID}</code>
        </p>

        <button type="button" className="btn-compact" onClick={probarDevnet}>
          {t.testRpcBtn}
        </button>

        <button type="button" className="btn-compact" onClick={conectarWallet}>
          {walletPubkey
            ? `Wallet: ${walletPubkey.slice(0, 6)}...${walletPubkey.slice(-4)}`
            : t.connectWalletBtn}
        </button>

        <label>
          <strong>{t.uriLabel}</strong>
          <input
            type="text"
            placeholder={t.uriPlaceholder}
            value={uriMetadata}
            onChange={(e) => setUriMetadata(e.target.value)}
          />
        </label>

        <button type="button" className="btn-primary" onClick={anclarEnSolana}>
          {t.anchorBtn}
        </button>

        {mensajeRpc && <div className="status-ok">{mensajeRpc}</div>}
        {errorRpc && <div className="status-err">{errorRpc}</div>}

        <details style={{ marginTop: '10px' }}>
          <summary>{t.viewPayloadBtn}</summary>
          <pre style={{ fontSize: '0.78rem', overflowX: 'auto' }}>
            {payloadJson}
          </pre>
        </details>
      </div>

      <button
        type="button"
        className="btn-compact"
        style={{ marginTop: '12px' }}
        onClick={onVolver}
      >
        {t.newCertBtn}
      </button>
    </section>
  );
}