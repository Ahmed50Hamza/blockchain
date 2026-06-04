import React, { useState } from "react";

export default function DatasetList({ datasets, onSelectVerify, showToast }) {
  const [searchTerm, setSearchTerm] = useState("");

  const formatAddress = (addr) => {
    if (!addr) return "";
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} copié !`, "success");
  };

  // Filter datasets based on search input
  const filteredDatasets = datasets.filter((d) => {
    const term = searchTerm.toLowerCase();
    return (
      d.title.toLowerCase().includes(term) ||
      d.description.toLowerCase().includes(term) ||
      d.owner.toLowerCase().includes(term)
    );
  });

  return (
    <div>
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '2rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 700 }}>
            Explorateur de Datasets ({filteredDatasets.length})
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Consultez les fichiers enregistrés et vérifiez leur authenticité cryptographique.
          </p>
        </div>
        
        <div style={{ position: 'relative', width: '300px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Rechercher par titre, auteur..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', paddingLeft: '2.5rem' }}
          />
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
      </div>

      {filteredDatasets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </div>
          <h3>Aucun dataset trouvé</h3>
          <p>Soyez le premier à publier un jeu de données sur la blockchain !</p>
        </div>
      ) : (
        <div className="datasets-grid">
          {filteredDatasets.map((d, index) => (
            <div key={index} className="dataset-card">
              <div className="dataset-header">
                <h3 className="dataset-title" title={d.title}>{d.title}</h3>
                <span 
                  className="owner-badge"
                  title="Copier l'adresse de l'auteur"
                  onClick={() => copyToClipboard(d.owner, "Adresse de l'auteur")}
                >
                  {formatAddress(d.owner)}
                </span>
              </div>

              <p className="dataset-desc">{d.description}</p>

              <div className="dataset-meta">
                <div className="meta-row">
                  <span className="meta-label">IPFS CID</span>
                  <span className="meta-value">
                    <a 
                      href={`https://ipfs.io/ipfs/${d.cid}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      title="Ouvrir dans la passerelle IPFS"
                    >
                      {d.cid}
                    </a>
                  </span>
                </div>
                
                <div className="meta-row">
                  <span className="meta-label">SHA-256 Hash</span>
                  <span 
                    className="meta-value" 
                    style={{ cursor: 'pointer' }}
                    title="Copier le hash de fichier"
                    onClick={() => copyToClipboard(d.hash, "Hash SHA-256")}
                  >
                    {d.hash}
                  </span>
                </div>
              </div>

              <div className="dataset-actions">
                <a 
                  href={`https://ipfs.io/ipfs/${d.cid}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-card-action"
                  style={{ textDecoration: 'none' }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Télécharger
                </a>
                
                <button 
                  className="btn-card-action verify-btn"
                  onClick={() => onSelectVerify(d)}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Vérifier l'intégrité
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
