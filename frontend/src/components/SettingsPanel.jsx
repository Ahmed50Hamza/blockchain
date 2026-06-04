import React, { useState } from "react";

export default function SettingsPanel({ 
  useSimulation, 
  setUseSimulation, 
  pinataJwt, 
  setPinataJwt,
  showToast 
}) {
  const [jwtInput, setJwtInput] = useState(pinataJwt || "");

  const handleSaveJwt = (e) => {
    e.preventDefault();
    setPinataJwt(jwtInput);
    localStorage.setItem("pinata_jwt", jwtInput);
    showToast("Paramètres Pinata sauvegardés !", "success");
  };

  const handleClearJwt = () => {
    setJwtInput("");
    setPinataJwt("");
    localStorage.removeItem("pinata_jwt");
    showToast("Clé Pinata supprimée !", "success");
  };

  return (
    <div className="glass-card">
      <h2 className="card-title">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
        Configuration Stockage
      </h2>
      <p className="card-subtitle">
        Configurez le mode de stockage IPFS. Vous pouvez utiliser le simulateur intégré (aucune clé requise) ou connecter votre compte Pinata IPFS.
      </p>

      <div className="settings-grid">
        <div className="toggle-switch">
          <div className="switch-label">
            <span className="switch-title">Mode Simulateur IPFS</span>
            <span className="switch-desc">Génère un CID IPFS hors-ligne de façon instantanée</span>
          </div>
          <div className="switch-input-wrapper">
            <input
              type="checkbox"
              id="simulation-toggle"
              className="switch-checkbox"
              checked={useSimulation}
              onChange={(e) => {
                setUseSimulation(e.target.checked);
                showToast(
                  e.target.checked 
                    ? "Mode Simulateur activé !" 
                    : "Mode Simulateur désactivé. Pinata requis.", 
                  "info"
                );
              }}
            />
            <label htmlFor="simulation-toggle" className="switch-slider"></label>
          </div>
        </div>

        {!useSimulation && (
          <form onSubmit={handleSaveJwt} className="settings-form">
            <div className="form-group">
              <label className="form-label" htmlFor="pinata-jwt">JWT Pinata (API Key)</label>
              <input
                type="password"
                id="pinata-jwt"
                className="form-input"
                placeholder="Introduisez votre clé Pinata JWT..."
                value={jwtInput}
                onChange={(e) => setJwtInput(e.target.value)}
                required
              />
              <span className="switch-desc" style={{ marginTop: '0.25rem' }}>
                Vos clés sont conservées localement dans votre propre navigateur pour plus de sécurité.
              </span>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                type="submit" 
                className="btn-submit"
                style={{ flex: 2, padding: '0.75rem' }}
              >
                Sauvegarder
              </button>
              
              {pinataJwt && (
                <button 
                  type="button" 
                  className="btn-card-action"
                  onClick={handleClearJwt}
                  style={{ flex: 1, border: '1px solid rgba(255, 63, 63, 0.3)', color: 'var(--color-error)' }}
                >
                  Effacer
                </button>
              )}
            </div>
          </form>
        )}

        <div className="alert-info">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          <div>
            <strong>Comment ça marche ?</strong>
            <p style={{ marginTop: '0.25rem' }}>
              Chaque dataset publié génère un CID (Identifiant de Contenu) unique. En mode réel, le fichier est envoyé de manière chiffrée sur la passerelle IPFS décentralisée via Pinata. En mode simulation, l'identifiant est généré de manière déterministe grâce au contenu de votre fichier.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
