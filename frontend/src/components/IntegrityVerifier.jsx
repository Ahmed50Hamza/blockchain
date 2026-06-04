import React, { useState, useEffect, useRef } from "react";

export default function IntegrityVerifier({ datasets, selectedDataset, showToast }) {
  const [targetDataset, setTargetDataset] = useState(null);
  const [file, setFile] = useState(null);
  const [localHash, setLocalHash] = useState("");
  const [calculating, setCalculating] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null); // 'success' | 'error' | null
  const fileInputRef = useRef(null);

  // Sync selectedDataset from parent
  useEffect(() => {
    if (selectedDataset) {
      setTargetDataset(selectedDataset);
      // Reset verification state when dataset changes
      setFile(null);
      setLocalHash("");
      setVerificationResult(null);
    }
  }, [selectedDataset]);

  const handleDatasetChange = (e) => {
    const selectedIndex = e.target.value;
    if (selectedIndex === "") {
      setTargetDataset(null);
    } else {
      setTargetDataset(datasets[selectedIndex]);
    }
    setFile(null);
    setLocalHash("");
    setVerificationResult(null);
  };

  const calculateHash = async (selectedFile) => {
    setCalculating(true);
    setVerificationResult(null);
    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      
      setLocalHash(hashHex);
      
      // Perform verification
      if (targetDataset) {
        if (hashHex === targetDataset.hash) {
          setVerificationResult("success");
          showToast("Intégrité du fichier vérifiée !", "success");
        } else {
          setVerificationResult("error");
          showToast("Intégrité compromise !", "error");
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Erreur lors du calcul du hash.", "error");
    } finally {
      setCalculating(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      calculateHash(selectedFile);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const selectedFile = e.dataTransfer.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      calculateHash(selectedFile);
    }
  };

  const triggerFileInput = () => {
    if (!targetDataset) {
      showToast("Veuillez d'abord sélectionner un dataset.", "error");
      return;
    }
    fileInputRef.current.click();
  };

  return (
    <div className="verifier-card glass-card">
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
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        Vérificateur d'Intégrité
      </h2>
      <p className="card-subtitle">
        Glissez-déposez le fichier de données original pour recalculer son empreinte SHA-256 locale et la comparer avec l'empreinte inviolable scellée dans la Blockchain.
      </p>

      <div className="form-group" style={{ marginBottom: '2rem' }}>
        <label className="form-label" htmlFor="select-dataset">Étape 1 : Sélectionner le Dataset Blockchain</label>
        <select
          id="select-dataset"
          className="form-input"
          value={targetDataset ? datasets.findIndex(d => d.hash === targetDataset.hash) : ""}
          onChange={handleDatasetChange}
          style={{ width: '100%', background: 'rgba(22, 26, 41, 0.95)', cursor: 'pointer' }}
        >
          <option value="">-- Choisissez un dataset enregistré --</option>
          {datasets.map((d, index) => (
            <option key={index} value={index}>
              {d.title} ({d.cid.substring(0, 8)}...)
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Étape 2 : Uploader le fichier local à vérifier</label>
        <div 
          className={`file-dropzone ${!targetDataset ? "disabled" : ""} ${file ? "has-file" : ""}`}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={triggerFileInput}
          style={{
            opacity: targetDataset ? 1 : 0.4,
            cursor: targetDataset ? 'pointer' : 'not-allowed'
          }}
        >
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
            accept=".csv,.xlsx"
            onChange={handleFileChange}
            disabled={!targetDataset || calculating}
          />
          <div className="file-icon">
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <polyline points="9 15 12 12 15 15" />
            </svg>
          </div>
          {file ? (
            <div>
              <span className="file-info" style={{ fontWeight: 600 }}>{file.name}</span>
              <span className="file-info" style={{ display: 'block', fontSize: '0.8rem' }}>
                ({(file.size / 1024).toFixed(2)} KB)
              </span>
            </div>
          ) : (
            <div>
              <span className="file-info" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                {targetDataset 
                  ? "Glissez-déposez le fichier ici" 
                  : "Sélectionnez d'abord un dataset ci-dessus"}
              </span>
              {targetDataset && (
                <span className="file-info" style={{ display: 'block', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                  ou cliquez pour parcourir vos dossiers
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {calculating && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '1.5rem 0', color: 'var(--color-secondary)' }}>
          <span className="spinner" style={{ width: 16, height: 16 }}></span>
          <span>Calcul de la signature numérique du fichier local...</span>
        </div>
      )}

      {verificationResult === "success" && targetDataset && (
        <div className="verify-status-box success">
          <div className="status-header success">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>INTÉGRITÉ VÉRIFIÉE</span>
          </div>
          <p className="status-details">
            Félicitations ! Le fichier correspond exactement aux données enregistrées sur la Blockchain Ethereum. Aucune altération ou falsification n'a été détectée.
          </p>
          <div style={{ fontSize: '0.8rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <div><strong>Blockchain Hash :</strong> <span>{targetDataset.hash}</span></div>
            <div><strong>Fichier Local Hash :</strong> <span>{localHash}</span></div>
          </div>
        </div>
      )}

      {verificationResult === "error" && targetDataset && (
        <div className="verify-status-box error">
          <div className="status-header error">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <octagon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>INTÉGRITÉ COMPROMISE</span>
          </div>
          <p className="status-details" style={{ color: 'rgba(255,255,255,0.9)' }}>
            <strong>Attention !</strong> L'empreinte numérique du fichier local ne correspond pas à la signature enregistrée sur la blockchain. Le fichier a été modifié, falsifié ou corrompu.
          </p>
          <div style={{ fontSize: '0.8rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', color: '#ff7f7f' }}>
            <div><strong>Blockchain Hash (Original) :</strong> <span>{targetDataset.hash}</span></div>
            <div><strong>Fichier Local Hash (Falsifié) :</strong> <span>{localHash}</span></div>
          </div>
        </div>
      )}
    </div>
  );
}
