# 🛡️ CertiChain Inclusiva — Certificados Académicos Inhackeables en Solana

**CertiChain Inclusiva** es una aplicación descentralizada (dApp) *Mobile-First* construida sobre **Solana** que erradica el fraude de títulos y diplomas académicos mediante criptografía SHA-256, códigos QR verificables públicamente y estándares internacionales de **Accesibilidad Universal (WCAG 2.2 AA/AAA)**[cite: 8].

---

## 🎯 ¿Qué dolor soluciona?
* **Falsificación y adulteración de certificados:** Miles de diplomas en PDF e imágenes de universidades, institutos y plataformas E-learning (Coursera, Udemy, Platzi, Domestika) son fácilmente editables sin que un empleador pueda comprobar su autenticidad al instante[cite: 8].
* **Exclusión digital en Web3:** Las aplicaciones blockchain tradicionales suelen presentar interfaces oscuras, llenas de jerga técnica y dependientes de alertas sonoras o wallets complejas, dejando fuera a personas con **baja visión, ceguera o hipoacusia (discapacidad auditiva)** y a reclutadores sin conocimientos cripto[cite: 8].

---

## 💡 ¿A quién ayuda?
1. **Instituciones Educativas y Plataformas E-learning:** Emiten diplomas en PDF cuya huella matemática (SHA-256) queda sellada de forma inmutable en Solana.
2. **Estudiantes y Egresados:** Pueden blindar certificados ya obtenidos subiendo su archivo original y vinculando su URL académica pública para proteger su trayectoria contra clonaciones.
3. **Empleadores y Auditores (Cero fricción Web3):** Verifican cualquier certificado escaneando su código QR desde el celular **sin instalar wallets ni crear cuentas**.
4. **Personas con Discapacidad Visual o Auditiva:** Navegan con total autonomía gracias a modos de alto contraste, lectura de pantalla nativa y feedback visual/háptico[cite: 8].

---

## 🚀 Implementación Técnica y Diferenciadores
* **Doble Flujo de Protección:**
  * *Modo Emisor:* Genera el PDF oficial, calcula su hash SHA-256 en el cliente (Web Crypto API) y ancla sus metadatos on-chain mediante **Metaplex Core** en Solana Devnet.
  * *Modo Blindaje Existente:* Permite notarizar certificados previos (PDF/PNG/JPG) junto con su URL de respaldo original.
* **Auditor Público Anti-Fraude vía QR:** Al escanear el QR, el validador cruza los bytes del archivo recibido contra el hash original y consulta el estado on-chain vía JSON-RPC. Si se altera un solo píxel o letra del PDF, dispara una alerta visual y háptica de fraude[cite: 8].
* **Accesibilidad Universal Nativa (Diferenciador Clave):**
  * **Baja Visión / Ceguera:** Alternador instantáneo entre *Vista Profesional* y *Vista Baja Visión* (contraste > 14:1 negro/amarillo AAA + tipografía ampliada) y botón de **Lectura en Voz Alta** en español (`Web Speech API`)[cite: 8].
  * **Hipoacusia (Discapacidad Auditiva):** Cero dependencia de alertas sonoras; barra visual de progreso por pasos, iconografía de alto impacto y **vibración háptica diferenciada** (`navigator.vibrate`) para confirmar validez o alertar fraude[cite: 8].

---

## 🛠️ Stack Tecnológico
* **Frontend:** React + Vite (*Mobile-First*, CSS Variables dinámicas WCAG 2.2)[cite: 8]
* **Blockchain & Estándares:** Solana Devnet (`@solana/web3.js`), Metaplex Core (`@metaplex-foundation/mpl-core`)
* **Criptografía y Documentos:** Web Crypto API (`SHA-256`), `jsPDF`, `qrcode`
* **Infraestructura:** Desplegado en **Cloudflare Pages** con dominio personalizado (`certichain.jufeyzar.cl`).

---

## 💻 Ejecución Local

```bash
# 1. Clonar repositorio
git clone [https://github.com/melek-eyzaguirre-dev/certichain-inclusiva.git](https://github.com/melek-eyzaguirre-dev/certichain-inclusiva.git)
cd certichain-inclusiva

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
npm run dev
