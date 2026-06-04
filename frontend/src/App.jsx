import React, { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";

// Component imports
import Navbar from "./components/Navbar";
import RegisterForm from "./components/RegisterForm";
import DatasetList from "./components/DatasetList";
import IntegrityVerifier from "./components/IntegrityVerifier";
import SettingsPanel from "./components/SettingsPanel";

// Contract Configuration
import contractsConfig from "./contracts-config.json";

export default function App() {
  const [account, setAccount] = useState(null);
  const [dsrBalance, setDsrBalance] = useState("0.00");
  const [ethBalance, setEthBalance] = useState("0.00");
  const [datasets, setDatasets] = useState([]);
  const [activeTab, setActiveTab] = useState("explorer");
  const [selectedVerifyDataset, setSelectedVerifyDataset] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  // Settings
  const [useSimulation, setUseSimulation] = useState(true);
  const [pinataJwt, setPinataJwt] = useState("");

  // Toast Notification
  const [toast, setToast] = useState(null);

  // Contracts state
  const [registryContract, setRegistryContract] = useState(null);
  const [tokenContract, setTokenContract] = useState(null);

  // Toast Handler
  const showToast = useCallback((message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Fetch balances and registered datasets
  const loadBlockchainData = useCallback(async (userAddress, regCont, tokCont) => {
    try {
      if (!window.ethereum || !userAddress) return;

      const provider = new ethers.BrowserProvider(window.ethereum);
      
      // 1. Fetch ETH Balance
      const balance = await provider.getBalance(userAddress);
      setEthBalance(ethers.formatEther(balance));

      // 2. Fetch DSR Balance
      if (tokCont) {
        const tokenBal = await tokCont.balanceOf(userAddress);
        setDsrBalance(ethers.formatEther(tokenBal));
      }

      // 3. Fetch Registered Datasets from Smart Contract
      if (regCont) {
        const rawDatasets = await regCont.getAllDatasets();
        const formattedDatasets = rawDatasets.map((d) => ({
          cid: d.cid,
          title: d.title,
          description: d.description,
          owner: d.owner,
          hash: d.hash
        }));
        // Reverse to show newest first
        setDatasets(formattedDatasets.reverse());
      }
    } catch (err) {
      console.error("Error loading blockchain data:", err);
    }
  }, []);

  // Initialize Contracts
  const initContracts = useCallback(async (userAddress) => {
    if (!window.ethereum) return null;

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      // Instantiate contracts with the signer (allows writing transactions)
      const regContract = new ethers.Contract(
        contractsConfig.datasetRegistry.address,
        contractsConfig.datasetRegistry.abi,
        signer
      );

      const tokContract = new ethers.Contract(
        contractsConfig.rewardToken.address,
        contractsConfig.rewardToken.abi,
        signer
      );

      setRegistryContract(regContract);
      setTokenContract(tokContract);

      if (userAddress) {
        await loadBlockchainData(userAddress, regContract, tokContract);
      }

      return { regContract, tokContract };
    } catch (err) {
      console.error("Contract initialization failed:", err);
      showToast("Impossible d'initialiser les contrats. Réseau incorrect ?", "error");
      return null;
    }
  }, [loadBlockchainData, showToast]);

  // Connect MetaMask Wallet
  const connectWallet = async () => {
    if (!window.ethereum) {
      showToast("MetaMask n'est pas installé. Veuillez l'installer !", "error");
      return;
    }

    setIsConnecting(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const userAddress = accounts[0];
      setAccount(userAddress);
      showToast("Portefeuille MetaMask connecté !", "success");

      // Initialize contracts with the newly connected account
      await initContracts(userAddress);
    } catch (err) {
      console.error(err);
      showToast("Échec de la connexion au portefeuille.", "error");
    } finally {
      setIsConnecting(false);
    }
  };

  // Listen to Account Changes & Chain Changes
  useEffect(() => {
    if (window.ethereum) {
      // Check if already connected
      const checkConnection = async () => {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.listAccounts();
        if (accounts.length > 0) {
          const userAddress = accounts[0].address;
          setAccount(userAddress);
          await initContracts(userAddress);
        }
      };
      
      checkConnection();

      const handleAccountsChanged = async (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          await initContracts(accounts[0]);
          showToast("Compte modifié dans MetaMask !", "info");
        } else {
          setAccount(null);
          setDsrBalance("0.00");
          setEthBalance("0.00");
          setRegistryContract(null);
          setTokenContract(null);
          showToast("Portefeuille déconnecté.", "warning");
        }
      };

      const handleChainChanged = () => {
        window.location.reload();
      };

      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);

      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener("chainChanged", handleChainChanged);
      };
    }
  }, [initContracts, showToast]);

  // Load local settings on startup
  useEffect(() => {
    const savedJwt = localStorage.getItem("pinata_jwt");
    if (savedJwt) {
      setPinataJwt(savedJwt);
      setUseSimulation(false);
    }
  }, []);

  // Navigation handlers
  const handleSelectVerify = (dataset) => {
    setSelectedVerifyDataset(dataset);
    setActiveTab("verifier");
  };

  const handleRefresh = async () => {
    if (account && registryContract && tokenContract) {
      await loadBlockchainData(account, registryContract, tokenContract);
    }
  };

  return (
    <div className="app-container">
      <Navbar 
        account={account} 
        dsrBalance={dsrBalance} 
        ethBalance={ethBalance} 
        connectWallet={connectWallet}
        isConnecting={isConnecting}
      />

      <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Registre Décentralisé d'Intégrité de Données
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto' }}>
          Sécurisez vos datasets sur Ethereum & IPFS, assurez leur non-falsification cryptographique et accumulez des récompenses.
        </p>
      </header>

      <div className="tabs-header">
        <button 
          className={`tab-btn ${activeTab === "explorer" ? "active" : ""}`}
          onClick={() => setActiveTab("explorer")}
        >
          Explorateur
        </button>
        <button 
          className={`tab-btn ${activeTab === "publish" ? "active" : ""}`}
          onClick={() => setActiveTab("publish")}
        >
          Publier
        </button>
        <button 
          className={`tab-btn ${activeTab === "verifier" ? "active" : ""}`}
          onClick={() => setActiveTab("verifier")}
        >
          Vérificateur
        </button>
        <button 
          className={`tab-btn ${activeTab === "settings" ? "active" : ""}`}
          onClick={() => setActiveTab("settings")}
        >
          Paramètres
        </button>
      </div>

      <main style={{ flexGrow: 1 }}>
        {activeTab === "explorer" && (
          <DatasetList 
            datasets={datasets} 
            onSelectVerify={handleSelectVerify}
            showToast={showToast}
          />
        )}

        {activeTab === "publish" && (
          <div style={{ maxWidth: '650px', margin: '0 auto' }}>
            {account ? (
              <RegisterForm 
                contract={registryContract} 
                account={account}
                useSimulation={useSimulation}
                pinataJwt={pinataJwt}
                onSuccess={handleRefresh}
                showToast={showToast}
              />
            ) : (
              <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ color: 'var(--color-warning)', marginBottom: '1rem' }}
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <h3>Connexion Requise</h3>
                <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
                  Veuillez connecter votre portefeuille MetaMask pour pouvoir publier un dataset sur la Blockchain.
                </p>
                <button className="btn-connect" style={{ margin: '0 auto' }} onClick={connectWallet}>
                  <span>Connecter MetaMask</span>
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === "verifier" && (
          <IntegrityVerifier 
            datasets={datasets} 
            selectedDataset={selectedVerifyDataset}
            showToast={showToast}
          />
        )}

        {activeTab === "settings" && (
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <SettingsPanel 
              useSimulation={useSimulation}
              setUseSimulation={setUseSimulation}
              pinataJwt={pinataJwt}
              setPinataJwt={setPinataJwt}
              showToast={showToast}
            />
          </div>
        )}
      </main>

      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === "success" && (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
          {toast.type === "error" && (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
