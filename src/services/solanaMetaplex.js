import { Connection, clusterApiUrl, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { generateSigner } from '@metaplex-foundation/umi';
import { walletAdapterIdentity } from '@metaplex-foundation/umi-signer-wallet-adapters';
import { mplCore, create } from '@metaplex-foundation/mpl-core';

export const SOLANA_DEVNET_RPC = clusterApiUrl('devnet');

export async function verificarConexionDevnet() {
  const connection = new Connection(SOLANA_DEVNET_RPC, 'confirmed');
  const [slot, version] = await Promise.all([
    connection.getSlot(),
    connection.getVersion(),
  ]);

  return {
    conectado: true,
    rpc: SOLANA_DEVNET_RPC,
    slotActual: slot,
    versionSolana: version['solana-core'],
  };
}

export function obtenerProveedorWallet() {
  if (typeof window === 'undefined') return null;
  if (window.solana?.isPhantom) return window.solana;
  if (window.solflare?.isSolflare) return window.solflare;
  if (window.solana) return window.solana;
  return null;
}

export async function conectarBilleteraDevnet() {
  const provider = obtenerProveedorWallet();
  if (!provider) {
    throw new Error(
      'No se detectó una billetera Solana (ej. Phantom o Solflare). Abre la app desde el navegador de tu billetera móvil o instala la extensión.'
    );
  }

  const respuesta = await provider.connect();
  const publicKeyStr = respuesta.publicKey.toString();
  const connection = new Connection(SOLANA_DEVNET_RPC, 'confirmed');
  const lamports = await connection.getBalance(new PublicKey(publicKeyStr));

  return {
    provider,
    publicKey: publicKeyStr,
    saldoSol: lamports / LAMPORTS_PER_SOL,
  };
}

export function construirMetadataMetaplex({ sha256, metadata }) {
  return {
    name: `Certificado: ${metadata.curso}`.slice(0, 32),
    symbol: 'CERT',
    description: `Certificado digital emitido a ${metadata.nombre} por ${metadata.emisor}. Hash SHA-256: ${sha256}`,
    external_url: metadata.urlOrigen || '',
    attributes: [
      { trait_type: 'Estudiante', value: metadata.nombre },
      { trait_type: 'Curso', value: metadata.curso },
      { trait_type: 'Institucion', value: metadata.emisor },
      { trait_type: 'UrlOrigen', value: metadata.urlOrigen || 'Directo' },
      { trait_type: 'FechaEmision', value: metadata.fechaIso },
      { trait_type: 'SHA256_Archivo', value: sha256 },
      { trait_type: 'Red', value: 'Solana Devnet' },
    ],
    properties: {
      category: 'document',
      certificateHashSha256: sha256,
    },
  };
}

export async function anclarHashEnMetaplexNFT({
  walletProvider,
  metadataUri,
  sha256,
  metadata,
}) {
  if (!walletProvider || !walletProvider.publicKey) {
    throw new Error('Debes conectar primero una billetera Solana en Devnet.');
  }
  if (!metadataUri) {
    throw new Error('Falta la URI pública del JSON de metadata (IPFS o Arweave).');
  }

  const walletAdapter = {
    publicKey: new PublicKey(walletProvider.publicKey.toString()),
    signTransaction: (tx) => walletProvider.signTransaction(tx),
    signAllTransactions: (txs) => walletProvider.signAllTransactions(txs),
  };

  const umi = createUmi(SOLANA_DEVNET_RPC)
    .use(walletAdapterIdentity(walletAdapter))
    .use(mplCore());

  const assetSigner = generateSigner(umi);

  const resultado = await create(umi, {
    asset: assetSigner,
    name: `Certificado - ${metadata.nombre}`.slice(0, 32),
    uri: metadataUri,
    plugins: [
      {
        type: 'Attributes',
        attributeList: [
          { key: 'sha256_archivo', value: sha256 },
          { key: 'id_certificado', value: metadata.idCertificado },
          { key: 'institucion', value: metadata.emisor },
          { key: 'estudiante', value: metadata.nombre },
          { key: 'curso', value: metadata.curso },
          { key: 'url_origen', value: metadata.urlOrigen || 'Directo' },
          { key: 'fecha_emision', value: metadata.fechaIso },
        ],
      },
    ],
  }).sendAndConfirm(umi);

  return {
    assetAddress: assetSigner.publicKey.toString(),
    signature: Buffer.from(resultado.signature).toString('base64'),
    explorerUrl: `https://explorer.solana.com/address/${assetSigner.publicKey.toString()}?cluster=devnet`,
  };
}