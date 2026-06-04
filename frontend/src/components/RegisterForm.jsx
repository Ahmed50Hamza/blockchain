import React, { useState, useRef } from "react";
import { ethers } from "ethers";

export default function RegisterForm({ 
  contract, 
  account, 
  useSimulation, 
  pinataJwt, 
  onSuccess, 
  showToast 
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [fileHash, setFileHash] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const fileInputRef = useRef(null);

  // Compute SHA-256 hash using the Web Crypto API
  const calculateHash = async (selectedFile) => {
    try {
      setUploadProgress("Calcul du hash SHA-256...");
      const arrayBuffer = await selectedFile.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      setFileHash(hashHex);
      setUploadProgress("");
    } catch (err) {
      console.error(err);
      showToast("Erreur lors du calcul du hash.", "error");
      setUploadProgress("");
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
    fileInputRef.current.click();
  };

  const uploadToIPFS = async () => {
    if (useSimulation) {
      setUploadProgress("IPFS (Simulation) : Génération du CID...");
      await new Promise(resolve => setTimeout(resolve, 1500));
      // Generate a realistic v0 IPFS CID using the first part of the SHA-256 hash
      const simulatedCid = "Qm" + fileHash.substring(0, 44);
      return simulatedCid;
    } else {
      if (!pinataJwt) {
        throw new Error("Clé JWT Pinata manquante. Veuillez la configurer dans l'onglet Paramètres.");
      }
      setUploadProgress("Pinata IPFS : Envoi du fichier...");
      
      const formData = new FormData();
      formData.append("file", file);

      const pinataMetadata = JSON.stringify({
        name: title || file.name,
        keyvalues: {
          sha256: fileHash
        }
      });
      formData.append("pinataMetadata", pinataMetadata);

      const pinataOptions = JSON.stringify({
        cidVersion: 0
      });
      formData.append("pinataOptions", pinataOptions);

      const response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${pinataJwt}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || "Échec de l'upload sur Pinata");
      }

      const responseData = await response.json();
      return responseData.IpfsHash;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!account) {
      showToast("Veuillez connecter votre portefeuille MetaMask.", "error");
      return;
    }
    if (!file) {
      showToast("Veuillez sélectionner un fichier de dataset.", "error");
      return;
    }
    if (!contract) {
      showToast("Le Smart Contract n'est pas prêt.", "error");
      return;
    }

    setLoading(true);
    try {
      // 1. Upload file to IPFS
      const cid = await uploadToIPFS();
      
      // 2. Register on Blockchain
      setUploadProgress("Blockchain : Signature de la transaction...");
      
      const tx = await contract.registerDataset(
        cid,
        title,
        description,
        fileHash
      );
      
      setUploadProgress("Blockchain : Enregistrement en cours...");
      await tx.wait();
      
      showToast("Dataset enregistré ! +10 DSR gagnés 🪙", "success");
      
      // Clear form
      setTitle("");
      setDescription("");
      setFile(null);
      setFileHash("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      
      // Refresh list
      onSuccess();
    } catch (err) {
      console.error(err);
      showToast(err.message || "Une erreur est survenue lors de l'enregistrement.", "error");
    } finally {
      setLoading(false);
      setUploadProgress("");
    }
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
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        Publier un Dataset
      </h2>
      <p className="card-subtitle">
        Enregistrez votre dataset sur la blockchain Ethereum. Les informations d'intégrité seront scellées à vie et vous obtiendrez des jetons DSR.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="dataset-title">Titre du Dataset</label>
          <input
            type="text"
            id="dataset-title"
            className="form-input"
            placeholder="Ex: Températures Mondiales 2025"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="dataset-desc">Description</label>
          <textarea
            id="dataset-desc"
            className="form-input"
            placeholder="Décrivez le contenu, la structure ou la source du dataset..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ minHeight: "100px", resize: "vertical" }}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Fichier Dataset (.csv, .xlsx)</label>
          <div 
            className={`file-dropzone ${file ? "has-file" : ""}`}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={triggerFileInput}
          >
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              accept=".csv,.xlsx"
              onChange={handleFileChange}
              disabled={loading}
            />
            <div className="file-icon">
              {file ? (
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
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              ) : (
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
                </svg>
              )}
            </div>
            {file ? (
              <div>
                <span className="file-info" style={{ fontWeight: 600 }}>{file.name}</span>
                <span className="file-info" style={{ display: 'block', fontSize: '0.8rem' }}>
                  ({(file.size / 1024).toFixed(2)} KB)
                </span>
                {fileHash && (
                  <div className="file-hash-preview">
                    SHA256: {fileHash.substring(0, 10)}...{fileHash.substring(fileHash.length - 10)}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <span className="file-info" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  Glissez-déposez votre fichier ici
                </span>
                <span className="file-info" style={{ display: 'block', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                  ou cliquez pour parcourir vos dossiers
                </span>
              </div>
            )}
          </div>
        </div>

        {uploadProgress && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '1rem 0', color: 'var(--color-secondary)', fontSize: '0.9rem' }}>
            <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }}></span>
            <span>{uploadProgress}</span>
          </div>
        )}

        <button 
          type="submit" 
          className="btn-submit"
          disabled={loading || !file || !account}
        >
          {loading ? (
            <>
              <span className="spinner"></span>
              <span>Enregistrement...</span>
            </>
          ) : (
            <>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              <span>Publier et Gagner 10 DSR</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
