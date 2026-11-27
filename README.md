# VilleClaire — Smart City & Blockchain

DApp de signalement et de suivi des problèmes urbains. React/Vite fournit l’interface, Solidity conserve les signalements et leur historique, Hardhat fournit le réseau local, ethers.js relie l’interface au contrat, MetaMask signe les transactions et SheetJS lit/écrit les fichiers Excel/CSV.

## Installation

Node.js 20+ requis.

```sh
npm install
npm run dev
```

## Démonstration blockchain locale

Terminal 1 — garder le nœud actif :

```sh
npm run chain
```

Terminal 2 — déployer (l’adresse est écrite automatiquement dans `src/contract-address.json`) :

```sh
npm run deploy:local
```

Dans MetaMask, ajouter Hardhat Local : RPC `http://127.0.0.1:8545`, Chain ID `31337`, monnaie `ETH`. Importer un compte de test affiché par le nœud Hardhat. Utiliser uniquement les clés de test locales, jamais de fonds ou de clés réels. Recharger l’interface après déploiement, connecter le compte, puis publier un signalement et confirmer la transaction.

Le compte de déploiement est propriétaire/agent municipal. Les comptes citoyens peuvent créer des dossiers ; seuls le propriétaire et les agents autorisés peuvent affecter une équipe et faire avancer les statuts. L’autorisation d’un agent peut être faite depuis la console Hardhat :

```js
const c = await ethers.getContractAt('UrbanIssueRegistry', 'ADRESSE_DU_CONTRAT');
await c.setAgent('ADRESSE_AGENT', true);
```

Le réseau Hardhat est éphémère : après un redémarrage du nœud, redéployer le contrat et recharger l’application.

## Fonctionnalités

- Création, consultation, recherche, filtre par statut et export Excel.
- Workflow `Reported → Assigned → InProgress → Resolved → Closed` et rôles municipaux dans le smart contract.
- Historique horodaté avec acteur, commentaires, équipe et événements Solidity.
- Import `.xlsx`, `.xls` et `.csv` avec aperçu, validation et sélection individuelle. Champs attendus : `issueType`, `location`, `description`, `priority` ; `issueId`, `reportDate`, `reportedBy`, `assignedTo` et `status` peuvent être présents mais ne remplacent pas ces champs opérationnels.
- `urban_issues.csv` fournit un jeu de données de démonstration fictif.

## Vérification

```sh
npm run build
npm run test:contract
```

Les tests couvrent la création, les événements et l’historique, les validations, les permissions et la progression des statuts.

## Confidentialité et réseau public

Les données écrites sur une blockchain sont publiques et permanentes. N’y placer aucune donnée personnelle ou sensible. Les comptes et données fournis ici sont réservés à la démonstration locale.

Pour un déploiement Sepolia, ajouter une configuration RPC et une clé de compte de test dans un fichier `.env` local (ignoré par Git), puis définir une tâche de déploiement Sepolia. Cette configuration n’est pas activée par défaut.

## Livrables

Contrat : `contracts/UrbanIssueRegistry.sol`. Tests : `test/UrbanIssueRegistry.test.js`. Interface : `src/`. Données de démonstration : `urban_issues.csv`. Captures d’écran et vidéo de démonstration doivent être enregistrées depuis le navigateur de présentation.
