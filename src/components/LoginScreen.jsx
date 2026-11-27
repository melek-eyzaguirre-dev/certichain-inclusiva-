import { useState } from 'react';
import { translations } from '../i18n/translations';

export default function LoginScreen({ lang = 'es', onLogin }) {
  const t = (translations[lang] || translations.es).login;
  const [institucion, setInstitucion] = useState('Coursera');
  const [correo, setCorreo] = useState('admin@institucion.org');
  const [password, setPassword] = useState('1234');
  const [verPass, setVerPass] = useState(false);

  const demoLabels = {
    es: '🚀 Probar Demo Instantánea (Sin crear cuenta)',
    en: '🚀 Try Instant Demo (No account needed)',
    pt: '🚀 Testar Demo Instantânea (Sem criar conta)',
    it: '🚀 Prova Demo Istantanea (Senza account)',
    fr: '🚀 Essayer la Démo Instantanée (Sans compte)',
    de: '🚀 Sofort-Demo Testen (Ohne Konto)',
  };

  function manejarEnvio(e) {
    e.preventDefault();
    if (password.trim().length < 4) return;
    onLogin({ institucion, correo });
  }

  function entrarModoDemo() {
    onLogin({
      institucion: 'CertiChain Global Academy (Demo)',
      correo: 'demo@certichain.jufeyzar.cl',
    });
  }

  return (
    <section className="card-screen">
      <h2>🏛️ {t.title}</h2>
      <p>{t.subtitle}</p>

      <div className="info-box-inclusive">
        ♿ <strong>{t.a11yNote}</strong>
      </div>

      {/* Acceso directo de 1 clic para jueces y usuarios sin cuenta */}
      <button
        type="button"
        className="btn-primary"
        onClick={entrarModoDemo}
        style={{
          marginBottom: '14px',
          backgroundColor: '#0f766e',
          borderColor: '#0f766e',
        }}
      >
        {demoLabels[lang] || demoLabels.es}
      </button>

      <form onSubmit={manejarEnvio} className="form-stack">
        <label>
          <strong>{t.platformLabel}</strong>
          <select
            value={institucion}
            onChange={(e) => setInstitucion(e.target.value)}
          >
            <option value="Coursera">Coursera</option>
            <option value="Udemy">Udemy</option>
            <option value="edX">edX</option>
            <option value="Platzi">Platzi</option>
            <option value="Empresa Certificadora">Empresa Certificadora</option>
            <option value="Universidad / Instituto">Universidad / Instituto</option>
          </select>
        </label>

        <label>
          <strong>{t.emailLabel}</strong>
          <input
            type="email"
            required
            placeholder={t.emailPlaceholder}
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />
        </label>

        <label>
          <strong>{t.passLabel}</strong>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type={verPass ? 'text' : 'password'}
              required
              minLength={4}
              placeholder={t.passPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="btn-compact"
              onClick={() => setVerPass((v) => !v)}
            >
              👁️ {verPass ? t.hidePass : t.showPass}
            </button>
          </div>
        </label>

        <button type="submit" className="btn-primary">
          ✅ {t.submitBtn} {institucion}
        </button>
      </form>
    </section>
  );
}