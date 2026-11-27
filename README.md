# VilleClaire — Smart City & Blockchain

> **Vidéo de démonstration :** le dossier [`video-demo/`](./video-demo/) est réservé à la vidéo. Ajoute le fichier vidéo avant la remise, ou son URL dans `video-demo/LIEN.txt` si tu l’héberges ailleurs. La vidéo n’est pas encore incluse dans ce dépôt.

VilleClaire permet aux citoyens de signaler des problèmes urbains et aux services municipaux de suivre les interventions. L’interface React communique avec le smart contract Solidity via MetaMask et ethers.js.

## Aperçu de l’application

Les captures utilisent les données fictives d’exemple.

### Accueil et signalements

![Page d’accueil de VilleClaire](./captures/01-accueil.png)

### Création d’un signalement

![Formulaire de création](./captures/02-formulaire.png)

### Détail et historique d’un dossier

![Historique des interventions](./captures/03-historique.png)

### Gestion municipale des équipes

![Page de gestion des équipes](./captures/04-equipes.png)

### Import Excel avec validation et sélection

![Aperçu de l’import Excel](./captures/05-import-excel.png)

## Contenu du projet

- `contracts/UrbanIssueRegistry.sol` : smart contract de gestion des signalements.
- `test/UrbanIssueRegistry.test.js` : tests du smart contract.
- `src/` : frontend React/Vite, intégration MetaMask et import Excel/CSV.
- `scripts/deploy.js` : déploiement local du contrat.
- `urban_issues.xlsx` et `urban_issues.csv` : données fictives pour tester l’import.
- `captures/` : captures d’écran intégrées ci-dessus.
- `video-demo/` : emplacement réservé à la vidéo de démonstration.

## Installation pas à pas

### Étape 1 — Installer Node.js

Installe Node.js version 20 ou plus récente. npm est installé avec Node.js. Ouvre un terminal et vérifie les deux commandes :

```bash
node --version
npm --version
```

### Étape 2 — Ouvrir le dossier du projet

Télécharge ou clone ce dépôt, puis ouvre un terminal dans son dossier racine — le dossier qui contient `package.json`.

### Étape 3 — Installer les dépendances

```bash
npm install
```

Cette commande installe React, Vite, ethers.js, SheetJS et Hardhat. Elle peut prendre quelques minutes la première fois.

### Étape 4 — Démarrer la blockchain locale

Ouvre un premier terminal dans le dossier du projet et lance :

```bash
npm run chain
```

Laisse ce terminal ouvert. Hardhat démarre le réseau local sur `http://127.0.0.1:8545` et affiche des comptes de test. Ces comptes et clés sont fictifs et réservés au réseau local.

### Étape 5 — Déployer le smart contract

Ouvre un deuxième terminal dans le même dossier et lance :

```bash
npm run deploy:local
```

Le terminal affiche l’adresse déployée et le script l’enregistre dans `src/contract-address.json`.

### Étape 6 — Configurer MetaMask

Dans MetaMask, ajoute un réseau manuellement avec ces valeurs :

- Nom : `Hardhat Local`
- URL RPC : `http://127.0.0.1:8545`
- Chain ID : `31337`
- Symbole : `ETH`

Sélectionne ce réseau, puis importe un compte de test affiché par le terminal Hardhat. Utilise ces clés uniquement sur Hardhat Local ; ne les utilise jamais sur un réseau public ou avec de vrais fonds.

Le compte qui déploie le contrat est le propriétaire et dispose des droits municipaux initiaux. Pour une démo simple, importe le compte Hardhat numéro 0 comme compte municipal. Les autres comptes peuvent créer des signalements. Pour affecter des équipes ou changer les statuts, il faut le propriétaire ou un agent autorisé.

### Étape 7 — Lancer le frontend

Ouvre un troisième terminal dans le dossier du projet et lance :

```bash
npm run dev
```

Ouvre l’adresse locale indiquée par Vite, généralement `http://localhost:5173`. Connecte MetaMask et vérifie que le portefeuille est sur `Hardhat Local`.

### Étape 8 — Essayer les fonctions

1. Clique sur **Nouveau signalement**, remplis les champs et publie.
2. Confirme la transaction dans MetaMask et attends son exécution.
3. Ouvre le dossier pour consulter son historique.
4. Avec le compte propriétaire, ouvre **Gestion des équipes**, puis clique **Affecter** sur un dossier signalé.
5. Pour tester l’import, clique **Importer un fichier**, sélectionne `urban_issues.xlsx`, vérifie l’aperçu et les lignes sélectionnées, puis importe les lignes valides.

Le réseau local est temporaire. Après avoir arrêté puis redémarré Hardhat, redéploie le contrat et recharge le site. Si MetaMask garde un nonce d’une ancienne session Hardhat, efface l’activité et les données de nonce du compte sur le réseau Hardhat Local, puis réessaie.

## Tests et compilation

Dans un terminal à la racine :

```bash
npm run test:contract
npm run build
```

Les tests couvrent la création et la consultation, les champs et priorités invalides, les rôles autorisés, les événements, l’historique et la progression des statuts.

## Données et sécurité

Les colonnes opérationnelles requises à l’import sont `issueType`, `location`, `description` et `priority`. Types : `StreetLight`, `Road`, `Waste`, `Water`, `Other`. Priorités : `Low`, `Medium`, `High` ou `1`, `2`, `3`.

Les données inscrites sur blockchain sont publiques et permanentes. N’ajoute aucune donnée personnelle ou sensible. Ne publie jamais une clé privée. L’adresse inscrite dans `src/contract-address.json` correspond au réseau local de la session de déploiement ; ce n’est pas une adresse Sepolia permanente.
