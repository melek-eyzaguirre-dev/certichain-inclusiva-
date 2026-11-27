# 🛡️ CertiChain Inclusiva — Anti-Fraud Verifiable Credentials & WCAG 2.2 Accessibility on Solana

> **🌐 LIVE DEMO / PRODUCTION DAPP:** **[https://certichain.jufeyzar.cl/](https://certichain.jufeyzar.cl/)**  
> **📜 SOLANA DEVNET PROGRAM ID:** `AKek7YuRXXdjdMsmGe1WRLJUwnzETvhE3sjx3iYypQDr`

**CertiChain Inclusiva** is a decentralized credential issuance and anti-fraud verification platform built on **Solana** for the **Dev3pack & ChileDAO Global Solana Hackathon**. It combines client-side **SHA-256 cryptographic hashing**, **Solana Devnet anchoring**, **6-language global support**, and a **WCAG 2.2 AAA Multimodal Accessibility Hub** for people with low vision, blindness, and deafness/hard-of-hearing (HoH).

---

## 🔗 Hackathon Submission Links

- **🚀 Live Application (Try Instant 1-Click Demo):** [https://certichain.jufeyzar.cl/](https://certichain.jufeyzar.cl/)
- **⛓️ Blockchain Network:** Solana Devnet
- **📜 Anchor Smart Contract (Program ID):** `AKek7YuRXXdjdMsmGe1WRLJUwnzETvhE3sjx3iYypQDr`
- **🔍 Solana Explorer (Devnet):** [View Deployed Program](https://explorer.solana.com/address/AKek7YuRXXdjdMsmGe1WRLJUwnzETvhE3sjx3iYypQDr?cluster=devnet)
- **🎥 Demo Video (Under 3 Minutes):** `[INSERT_YOUR_YOUTUBE_OR_LOOM_LINK_HERE]`

---

## 💡 What Problem Does It Solve?

1. **Academic & Technical Credential Fraud:** Digital PDF certificates can be easily forged or altered, and employers lack a fast, free way to prove whether a certificate is authentic.
2. **Exclusion in Web3:** Traditional dApps rely on dark interfaces, complex crypto jargon, and audio-only or color-only cues—excluding people with **low vision, blindness, deafness/hard-of-hearing (HoH)**, and non-English speakers.

**How CertiChain Solves Both:**
- **For Institutions (Issuers):** Issue a student diploma in 3 steps (or use our **1-Click Instant Demo** at [https://certichain.jufeyzar.cl/](https://certichain.jufeyzar.cl/)). The browser computes a unique **64-character SHA-256 fingerprint**, embeds metadata into a **verification QR code**, and anchors the proof on **Solana Devnet**.
- **For Employers & Verifiers:** Scan the QR code or upload the PDF/image file—**no wallet, account, or gas fees required**. If even a single pixel or letter was modified, the SHA-256 hash mismatches and triggers an immediate tamper alert.

---

## 🛠️ Technical Stack & Architecture

- **Frontend:** React 18 + Vite deployed on Cloudflare Pages ([https://certichain.jufeyzar.cl/](https://certichain.jufeyzar.cl/)).
- **Smart Contract:** Rust + Anchor Framework deployed on Solana Devnet (`AKek7YuRXXdjdMsmGe1WRLJUwnzETvhE3sjx3iYypQDr`), storing deterministic Program Derived Addresses (PDAs) seeded by each certificate's SHA-256 hash.
- **Client-Side Cryptography:** Native Web Crypto API (`crypto.subtle.digest('SHA-256')`) for zero-server, privacy-preserving file auditing.
- **Multimodal Accessibility Hub (WCAG 2.2 AAA):**
  - **Low Vision & Blindness:** One-click AAA High-Contrast theme (`data-tema="baja-vision"`), dynamic text scaling (`A+` / `100%`), semantic ARIA landmarks, and native multilingual text-to-speech (`Web Speech API`).
  - **Deaf / Hard-of-Hearing (HoH) Support:** Persistent high-contrast visual status banner (`role="status"`, `aria-live="polite"`), synchronized live captions/subtitles during voice narration, and differentiated mobile haptic vibrations (`navigator.vibrate`).
- **6-Language Global Interface (Single Subdomain):** Instant switching across **Spanish (ES), English (EN), Portuguese (PT), Italian (IT), French (FR), and German (DE)** with automatic speech synthesis and live captions matching the selected language.

---

## 🧪 How to Test the Live Demo in 60 Seconds

1. Open **[https://certichain.jufeyzar.cl/](https://certichain.jufeyzar.cl/)**.
2. Switch the top language selector to **🇺🇸 EN** (or any of the 6 supported languages).
3. Test **Accessibility Hub**: Toggle **Low Vision Mode**, scale text (`A+`), and click **Listen + Subtitles** to see live synchronized captions and visual status alerts.
4. Click **🚀 Try Instant Demo (No account needed)** to enter the issuer dashboard immediately.
5. Generate and download a PDF certificate with its embedded QR code and SHA-256 fingerprint.
6. Click **Verify QR / PDF**, upload the downloaded PDF to confirm **100% Integrity**, then upload any modified file to trigger the **Tamper Alert**.
7. Inspect the deployed Anchor contract on [Solana Explorer (Devnet)](https://explorer.solana.com/address/AKek7YuRXXdjdMsmGe1WRLJUwnzETvhE3sjx3iYypQDr?cluster=devnet).

---

## 🚀 Run Locally

```bash
git clone [https://github.com/melek-eyzaguirre-dev/certichain-movil.git](https://github.com/melek-eyzaguirre-dev/certichain-movil.git)
cd certichain-movil
npm install
cat << 'EOF' > .env
VITE_SOLANA_CLUSTER=devnet
VITE_SOLANA_RPC_URL=[https://api.devnet.solana.com](https://api.devnet.solana.com)
VITE_SOLANA_PROGRAM_ID=AKek7YuRXXdjdMsmGe1WRLJUwnzETvhE3sjx3iYypQDr
EOF
npm run dev
```

---

## 👩‍💻 Author

**Melek Julieta Eyzaguirre Arenas** — Full-Stack & Web3 Developer | Cybersecurity, IoT & Inclusive EdTech  
GitHub: [@melek-eyzaguirre-dev](https://github.com/melek-eyzaguirre-dev)
