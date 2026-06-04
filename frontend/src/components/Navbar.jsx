import React from "react";

export default function Navbar({ account, dsrBalance, ethBalance, connectWallet, isConnecting }) {
  const formatAddress = (addr) => {
    if (!addr) return "";
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const formatBalance = (bal) => {
    if (bal === null || bal === undefined) return "0.00";
    return parseFloat(bal).toFixed(2);
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
        <span>DataSphere</span>
      </div>

      <div className="nav-actions">
        {account && (
          <div className="user-balances">
            <div className="balance-item" title="Solde en Ethers (ETH)">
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
                <path d="M12 2L2 12h20L12 2zM12 22L2 12h20L12 22z" />
              </svg>
              <span>{formatBalance(ethBalance)} ETH</span>
            </div>
            
            <div className="balance-item" title="Solde en Récompenses (DSR)">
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
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8l-4 4 4 4M16 12H8" />
              </svg>
              <span>{formatBalance(dsrBalance)} DSR</span>
            </div>
          </div>
        )}

        {account ? (
          <div className="btn-connect connected">
            <div className="account-badge">
              <span className="account-dot"></span>
              <span>{formatAddress(account)}</span>
            </div>
          </div>
        ) : (
          <button 
            className="btn-connect" 
            onClick={connectWallet}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <>
                <span className="spinner"></span>
                <span>Connexion...</span>
              </>
            ) : (
              <>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                  <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                  <path d="M18 12a2 2 0 0 0 0 4h4v-4z" />
                </svg>
                <span>Connecter MetaMask</span>
              </>
            )}
          </button>
        )}
      </div>
    </nav>
  );
}
