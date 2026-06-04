# Projet Blockchain - Documentation de Déploiement et Exécution

## Vue d'ensemble
Ce projet est une application décentralisée (DApp) pour enregistrer et vérifier l'intégrité des datasets avec récompenses en tokens ERC20.

### Composants
- **RewardToken (DSR)** : Un token ERC20 pour récompenser les utilisateurs qui enregistrent des datasets
- **DatasetRegistry** : Un contrat pour enregistrer les datasets et gérer les récompenses
- **Frontend** : Interface React pour interagir avec les contrats

## Configuration requise
- Node.js v18+ (v20+ recommandé)
- Hardhat v2.28.6
- MetaMask ou un autre portefeuille Ethereum compatible

## Installation

### 1. Installer les dépendances du projet principal
```bash
npm install
```

### 2. Installer les dépendances du frontend
```bash
cd frontend
npm install
cd ..
```

## Compilation des Contrats

Compiler les contrats Solidity :
```bash
npm run compile
```

Les artefacts compilés seront générés dans le dossier `artifacts/`.

## Déploiement

### Option 1 : Déploiement sur un nœud Hardhat local

1. **Démarrer un nœud Hardhat local** (dans un terminal séparé) :
   ```bash
   npm run node
   ```
   Le nœud écoutera sur `http://127.0.0.1:8545`

2. **Déployer les contrats** (dans un autre terminal) :
   ```bash
   npm run deploy
   ```

   Cela va :
   - Déployer le contrat `RewardToken`
   - Déployer le contrat `DatasetRegistry`
   - Autoriser `DatasetRegistry` à minter des tokens
   - Générer `frontend/src/contracts-config.json` avec les adresses et ABIs

### Option 2 : Déploiement sur le réseau Hardhat en mémoire
```bash
npm run deploy:hardhat
```

## Exécution du Frontend

1. **Démarrer le serveur de développement** :
   ```bash
   npm run frontend
   ```

   Cela ouvrira l'application sur `http://localhost:5173` (ou le port suivant disponible)

2. **Connecter MetaMask** :
   - Ouvrir MetaMask
   - Ajouter un réseau personnalisé :
     - **Network Name** : Hardhat Local
     - **RPC URL** : http://127.0.0.1:8545
     - **Chain ID** : 31337
     - **Currency Symbol** : ETH
   - Importer les comptes depuis le nœud Hardhat (utiliser les clés privées affichées au démarrage)

3. **Interagir avec l'application** :
   - Voir les datasets enregistrés
   - Enregistrer de nouveaux datasets
   - Vérifier l'intégrité des datasets
   - Consulter les soldes de tokens

## Scripts Disponibles

| Commande | Description |
|----------|-------------|
| `npm run compile` | Compile les contrats Solidity |
| `npm run node` | Démarre un nœud Hardhat local |
| `npm run deploy` | Déploie sur le nœud localhost |
| `npm run deploy:hardhat` | Déploie sur le réseau Hardhat en mémoire |
| `npm run frontend` | Démarre le serveur de développement frontend |
| `npm run frontend:build` | Construit le frontend pour la production |

## Structure du Projet

```
project-blockchain/
├── contracts/
│   ├── DatasetRegistry.sol    # Contrat principal d'enregistrement
│   └── RewardToken.sol         # Token ERC20 pour les récompenses
├── scripts/
│   ├── check-hre.js            # Utilitaire de vérification
│   └── deploy.js               # Script de déploiement
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Composant principal
│   │   ├── contracts-config.json # Config des contrats (généré)
│   │   └── components/         # Composants React
│   └── package.json
├── artifacts/                  # Artefacts compilés (généré)
├── hardhat.config.js           # Configuration Hardhat
└── package.json                # Dépendances du projet
```

## Contrats Déployés

### RewardToken (DSR)
- **Fonction** : Token ERC20 pour récompenser les contributeurs
- **Supply initiale** : 10,000 tokens au déployeur
- **Fonctions clés** :
  - `setRegistryAddress()` : Autoriser le registry à minter
  - `mintReward()` : Minter des tokens (via registry)

### DatasetRegistry
- **Fonction** : Enregistrer les datasets et récompenser les contributeurs
- **Récompense par dataset** : 10 DSR tokens (18 décimales)
- **Fonctions clés** :
  - `registerDataset()` : Enregistrer un nouveau dataset
  - `getDatasetCount()` : Nombre total de datasets
  - `getDataset()` : Récupérer un dataset spécifique
  - `getAllDatasets()` : Récupérer tous les datasets

## Dépannage

### "Cannot find module 'dotenv'"
```bash
npm install --save-dev dotenv
```

### Erreurs de compilation Solidity
```bash
npm run compile
```

### Métamask ne se connecte pas
1. Vérifier que le nœud Hardhat est actif
2. Vérifier la RPC URL : `http://127.0.0.1:8545`
3. Vérifier le Chain ID : `31337`

### Contrats non trouvés (erreur "contracts-config.json")
1. Assurez-vous que la compilation a réussi : `npm run compile`
2. Assurez-vous que le déploiement a réussi : `npm run deploy`
3. Vérifiez que `frontend/src/contracts-config.json` a été généré

## Développement

Pour contribuer au projet :
1. Les contrats Solidity doivent être compilés : `npm run compile`
2. Les composants React doivent respecter les conventions ESLint
3. Tester avec des datasets réalistes (IPFS CID, SHA-256 hash)

## Support
Pour les problèmes, consultez les logs Hardhat ou vérifiez la connexion Web3 dans le frontend.
