# 🛡️ CertiChain Inclusiva — Anti-Fraud Verifiable Credentials & WCAG 2.2 Accessibility on Solana

> **Submission for Dev3pack & ChileDAO Global Solana Hackathon**  
> Combining client-side SHA-256 cryptography and Solana Devnet anchoring with WCAG 2.2 AAA universal accessibility (Low Vision, Deaf/Hard-of-Hearing visual & haptic alerts) and 6-language global support.

---

## 🔗 Live Links & On-Chain Verification

- **🌐 Live Web App (Production):** [https://certichain.jufeyzar.cl](https://certichain.jufeyzar.cl)
- **⛓️ Solana Cluster:** Devnet
- **📜 Anchor Program ID:** `AKek7YuRXXdjdMsmGe1WRLJUwnzETvhE3sjx3iYypQDr`
- **🔍 Solana Explorer:** [Inspect Program on Devnet](https://explorer.solana.com/address/AKek7YuRXXdjdMsmGe1WRLJUwnzETvhE3sjx3iYypQDr?cluster=devnet)
- **🎥 Demo Video (Max 3 Mins):** `[PASTE_YOUTUBE_OR_LOOM_LINK_HERE]`

---

## 💡 What Problem Does It Solve? (Simple Explanation)

1. **Fake Diplomas & Altered Certificates:** Many PDF certificates can be easily edited, and employers have no fast way to prove if a credential is real.
2. **Exclusion in Web3:** Traditional blockchain apps use dark interfaces, complex crypto terms, and sound-only or color-only alerts—leaving behind people with **low vision, blindness, deafness/hard-of-hearing (HoH)**, and non-English speakers.

**How CertiChain Works:**
- **For Institutions (Issuers):** Generate a student diploma in 3 guided steps. The browser creates a unique **SHA-256 digital fingerprint**, embeds it into a **QR code**, and anchors the proof on **Solana Devnet**.
- **For Employers & Public Verifiers:** Scan the QR code or upload the PDF file—**no crypto wallet, account, or gas fees needed**. If even one letter in the PDF was changed, the SHA-256 hash mismatches and triggers an immediate fraud alert.

---

## 🛠️ Technical Architecture & Stack

- **Frontend:** React 18 + Vite deployed on Cloudflare Pages (`https://certichain.jufeyzar.cl`).
- **Smart Contract (On-Chain):** Rust + Anchor Framework deployed on Solana Devnet (`Program ID: AKek7YuRXXdjdMsmGe1WRLJUwnzETvhE3sjx3iYypQDr`), storing deterministic Program Derived Addresses (PDAs) seeded by the certificate's SHA-256 hash.
- **Cryptography:** Native Browser Web Crypto API (`crypto.subtle.digest('SHA-256')`) for zero-server, privacy-preserving file auditing.
- **Universal Accessibility Hub (WCAG 2.2 AAA):**
  - **Visual Impairment / Low Vision:** One-click AAA High-Contrast theme (`data-tema="baja-vision"`), dynamic text scaling (`A+` / `100%`), semantic ARIA regions, and native multilingual text-to-speech (`Web Speech API`).
  - **Deaf / Hard-of-Hearing (HoH) & Non-Speaking Support:** Persistent high-contrast visual status cards (`role="status"`, `aria-live="polite"`), live synchronized captions during voice narration, and mobile haptic feedback (`navigator.vibrate`).
- **Global i18n (Single Subdomain):** Instant switching across **Spanish (ES), English (EN), Portuguese (PT), Italian (IT), French (FR), and German (DE)** with automatic speech synthesis language matching.

---

## 🚀 Run Locally

```bash
git clone [https://github.com/melek-eyzaguirre-dev/certichain-movil.git](https://github.com/melek-eyzaguirre-dev/certichain-movil.git)
cd certichain-movil
npm install
echo "VITE_SOLANA_PROGRAM_ID=AKek7YuRXXdjdMsmGe1WRLJUwnzETvhE3sjx3iYypQDr" > .env
npm run dev
