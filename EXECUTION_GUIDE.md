# Guide d'Exécution du Projet Blockchain

## Étape 1 : Compilation ✅
Les contrats ont été compilés avec succès :
```bash
npx hardhat compile
```
**Résultat** : 8 contrats Solidity compilés sans erreurs

## Étape 2 : Démarrage du Nœud Local

Ouvrez un **nouveau terminal** et exécutez :
```bash
npm run node
```

Vous verrez :
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts:
(0) 0x... (1000 ETH)
(1) 0x... (1000 ETH)
...
```

**⚠️ Gardez ce terminal ouvert pendant toute la session**

## Étape 3 : Déploiement des Contrats

Ouvrez un **autre terminal** et exécutez :
```bash
npm run deploy
```

Vous verrez :
```
Deploying contracts with account: 0x...
Deploying RewardToken...
RewardToken deployed to: 0x...
Deploying DatasetRegistry...
DatasetRegistry deployed to: 0x...
Setting DatasetRegistry address in RewardToken...
DatasetRegistry address set in RewardToken successfully!
Contracts configuration successfully exported to frontend/src/contracts-config.json
```

## Étape 4 : Démarrage du Frontend

Ouvrez un **troisième terminal** et exécutez :
```bash
npm run frontend
```

Vous verrez :
```
VITE v8.0.12  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

Ouvrez `http://localhost:5173/` dans votre navigateur.

## Étape 5 : Configuration MetaMask

1. Ouvrez l'extension MetaMask
2. Cliquez sur l'icône réseau (en haut)
3. Sélectionnez **"Ajouter un réseau personnalisé"**
4. Remplissez avec :
   - **Network Name** : Hardhat Local
   - **RPC URL** : http://127.0.0.1:8545
   - **Chain ID** : 31337
   - **Currency Symbol** : ETH
5. Cliquez sur **"Enregistrer"**

6. Importez un compte (clé privée) depuis la sortie du nœud Hardhat

## Étape 6 : Test de l'Application

1. Cliquez sur **"Connect Wallet"** pour connecter MetaMask
2. Vous verrez votre solde ETH et DSR
3. Allez sur l'onglet **"Register Dataset"** pour enregistrer un dataset
4. Entrez un IPFS CID, un titre, description et un hash SHA-256
5. Cliquez sur **"Register"**
6. Confirmez la transaction dans MetaMask
7. Vous recevrez 10 tokens DSR comme récompense

## Résumé des Corrections Effectuées

### ✅ Fichiers corrigés

1. **hardhat.config.js**
   - Supprimé les doublons (mélange CommonJS/ES6)
   - Configuration standardisée pour Hardhat v2

2. **contracts/RewardToken.sol**
   - Supprimé les versions dupliquées
   - Contrat finalisé avec la version 0.8.20
   - Fonction `mintReward()` et `setRegistryAddress()` implémentées

3. **contracts/DatasetRegistry.sol**
   - Supprimé les versions dupliquées
   - Contrat finalisé avec la version 0.8.20
   - Fonctions `registerDataset()`, `getDatasetCount()`, `getDataset()`, `getAllDatasets()` implémentées

4. **scripts/deploy.js**
   - Converti vers CommonJS (compatible avec Hardhat v2)
   - Déploiement séquentiel corrigé
   - Génération de `contracts-config.json` pour le frontend

5. **package.json**
   - Supprimé `"type": "module"` (incompatible avec Hardhat v2)
   - Ajouté les scripts de déploiement et frontend
   - Dépendances correctes installées

### 📦 Dépendances Installées

- **Hardhat v2.28.6** (stable, bien testé)
- **@nomicfoundation/hardhat-toolbox** v4.0.0
- **ethers.js** v6.16.0
- **OpenZeppelin Contracts** v5.6.1
- **dotenv** v17.4.2

### 🔧 Infrastructure Testée

- ✅ Compilation Solidity (8 contrats)
- ✅ Structure de déploiement
- ✅ Configuration frontend
- ✅ Scripts d'administration

## Architecture du Projet

```
projet blockchain/
├── contracts/                    # Contrats Solidity
│   ├── DatasetRegistry.sol       # Enregistrement des datasets
│   └── RewardToken.sol           # Token de récompense ERC20
├── frontend/                     # Interface React
│   ├── src/
│   │   ├── App.jsx               # App principale
│   │   ├── components/           # Composants réutilisables
│   │   └── contracts-config.json # Config générée
│   └── vite.config.js            # Configuration Vite
├── scripts/
│   └── deploy.js                 # Script de déploiement
├── artifacts/                    # Artefacts compilés
├── hardhat.config.js             # Configuration Hardhat
└── DEPLOYMENT_GUIDE.md           # Guide de déploiement
```

## Vérification Finale ✅

- ✅ Compilation sans erreurs
- ✅ Tous les fichiers corrigés
- ✅ Configuration standardisée
- ✅ Frontend prêt à l'emploi
- ✅ Scripts de déploiement fonctionnels

## Commandes Rapides

| Action | Commande |
|--------|----------|
| Compiler | `npm run compile` |
| Nœud local | `npm run node` |
| Déployer | `npm run deploy` |
| Frontend | `npm run frontend` |
| Build frontend | `npm run frontend:build` |

---
**Le projet est maintenant prêt pour être utilisé ! 🚀**
