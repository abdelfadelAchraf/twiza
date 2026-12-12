# Twiza (ثويزا)

> **Chaque heure compte.** Plateforme d'échange de compétences basée sur le principe de la banque de temps : une heure donnée = une heure reçue, sans argent.

---

## Pourquoi « Twiza » ?

**Twiza** est une tradition amazighe d'entraide collective : les habitants d'un village viennent aider gratuitement une personne (construction d'une maison, récolte...), qui rendra le service plus tard. Notre application reprend ce principe à l'échelle numérique.

## Le concept

1. Chaque membre propose des compétences (cours d'anglais, réparation, design...) et en recherche d'autres.
2. Une heure de service = **1 crédit-temps**, quelle que soit la compétence.
3. Quand un service est terminé, les crédits sont transférés automatiquement du demandeur vers le prestataire.
4. Les membres se notent après chaque échange pour créer la confiance.

**Exemple :** Sara donne 2 h de cours d'anglais à Youssef. Sara gagne 2 crédits, Youssef en dépense 2. Sara peut ensuite utiliser ses crédits pour demander 1 h de réparation d'ordinateur à Karim.

---

## Fonctionnalités

### MVP
- [ ] Authentification (inscription, connexion, JWT, rôles)
- [ ] Profil utilisateur (bio, ville, compétences, solde)
- [ ] Annonces de compétences (offres et demandes) avec recherche et filtres
- [ ] Réservation (en attente, accepté, terminé, refusé, annulé)
- [ ] Crédits-temps avec transfert atomique et historique
- [ ] Avis et réputation (note de 1 à 5)

### Valeur ajoutée
- [ ] Notifications
- [ ] Espace administrateur (utilisateurs, modération, statistiques)

### Bonus
- [ ] Matching intelligent
- [ ] Calendrier avancé (détection de conflits)
- [ ] Temps réel avec Socket.io

---

## Stack technique

| Couche | Technologies |
|---|---|
| Front-end | React (Vite), React Router, Axios, Context API, Ant Design |
| Back-end | Node.js, Express |
| Base de données | MongoDB Atlas, Mongoose |
| Sécurité | JWT, bcrypt, cors, dotenv |
| Outils | Git/GitHub, Postman, MongoDB Compass, nodemon |
| Déploiement | Vercel (client), Render (serveur), MongoDB Atlas |

> MongoDB Atlas est obligatoire dès le départ : les transactions MongoDB (transfert de crédits) nécessitent un replica set.

---

## Charte graphique

| Rôle | Couleur | Code | Usage |
|---|---|---|---|
| Principale | Bleu Majorelle | `#2B3FA3` | Menu, boutons, titres (~60 %) |
| Fond | Bleu très clair | `#EAEEFA` | Arrière-plan, cartes (~30 %) |
| Contraste | Safran | `#E6A817` | Solde de crédits, étoiles, badges, bouton principal (~10 %) |

Texte principal : `#1F2937`.

Configuration Ant Design :

```jsx
const theme = {
  token: {
    colorPrimary: '#2B3FA3',
    colorBgLayout: '#EAEEFA',
    colorWarning: '#E6A817',
    colorTextBase: '#1F2937',
    borderRadius: 8,
  },
};
```

---

## Structure du projet

```
twiza/
├── server/
│   ├── config/          # Connexion MongoDB
│   ├── models/          # User, Skill, Booking, Transaction, Review
│   ├── controllers/     # Logique métier
│   ├── routes/          # Routes de l'API
│   ├── middleware/      # auth, rôles, gestion d'erreurs
│   ├── seed/            # Données de démonstration
│   ├── .env.example
│   └── server.js
├── client/
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── context/     # AuthContext
│       ├── services/    # Appels API (axios)
│       └── App.jsx
├── .gitignore
└── README.md
```

---

## Installation

### Parcours de réservation

- Depuis le tableau de bord, **Trouver un service** ouvre les offres. Depuis un profil, **Voir ses offres de services** affiche les offres du membre.
- Une demande concerne une seule offre, une date souhaitée et une durée de 0,5 à 8 heures (par demi-heure). Aucun échange réciproque n'est obligatoire.
- Les heures des demandes en attente et des rendez-vous acceptés sont réservées : solde disponible = solde actuel − heures réservées. La limite reste de −3 crédits.
- Le prestataire accepte ou refuse. L'acceptation confirme le rendez-vous, sans transférer de crédits.
- Le prestataire peut aussi **proposer un autre créneau** pour une demande en attente ou un rendez-vous confirmé qui n'a pas commencé. Le demandeur accepte ou refuse dans ses réservations ou dans le détail du calendrier. La date initiale reste en place jusqu'à l'accord ; la durée et les crédits ne changent pas. Un refus conserve la réservation initiale. Une seule proposition peut être en attente et la disponibilité est revérifiée lors de l'acceptation.
- Une demande en attente reste annulable par le demandeur. Un rendez-vous accepté est annulable par l'un des participants avant son début. Refus et annulation libèrent les heures.
- Après la fin du créneau, seul le demandeur confirme la réalisation. La durée acceptée est transférée en crédits dans une transaction MongoDB, puis les deux membres peuvent laisser un avis.
- Les notifications ouvrent directement les demandes reçues, les réservations ou le portefeuille.

### Vérifier le parcours

Avec le MongoDB local du fichier Docker Compose démarré, lancer `npm test --prefix server`.
Les tests utilisent une base locale temporaire unique, supprimée en fin d'exécution, sans modifier la base Twiza.
Ils couvrent les crédits réservés, les refus/annulations, les requêtes simultanées, la confirmation après la fin, les avis et l'annulation du transfert en cas d'erreur.
Pour vérifier la compilation du frontend : `npm run build --prefix client`.

### Prérequis
- Node.js 18 ou plus
- Un compte [MongoDB Atlas](https://www.mongodb.com/atlas) (offre gratuite)
- Git

### 1. Cloner le dépôt

```bash
git clone https://github.com/abdelfadelAchraf/twiza.git
cd twiza
```

### 2. Configurer le serveur

```bash
cd server
npm install
cp .env.example .env
```

Renseigner le fichier `.env` :

```env
PORT=5000
# MongoDB local (Docker) ; directConnection=true est indispensable avec le replica set local
MONGO_URI=mongodb://localhost:27017/twiza?directConnection=true
JWT_SECRET=une_cle_secrete_longue_et_aleatoire
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Lancer le serveur :

```bash
npm run dev
```

### 3. Configurer le client

```bash
cd client
npm install
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

L'application est disponible sur `http://localhost:5173`.

### 4. Charger les données de démonstration (optionnel)

En développement, le serveur ajoute par défaut les membres de démonstration et **49 annonces** : 42 offres (6 par catégorie) et 7 demandes d'aide. Chaque offre de démo dispose ainsi de 5 autres offres similaires.
Le seed ne supprime aucune donnée et conserve les annonces déjà modifiées. Il peut être relancé sans doublons grâce à un identifiant de démonstration unique.
Pour désactiver le chargement au démarrage, définir `SEED_ON_START=false`. En production, les annonces et membres de démonstration ne sont jamais ajoutés.
La commande suivante permet aussi de charger manuellement les données :

```bash
cd server
npm run seed
```

Cette commande ajoute également l'activité des cinq comptes de démonstration (hors production) :
- 30 services terminés et leurs transferts de crédits répartis sur six mois pour remplir les graphiques ;
- des rendez-vous confirmés à venir, des demandes avec un autre créneau proposé, des refus et des annulations ;
- un rendez-vous passé par membre, immédiatement validable dans **Mes réservations**, sans attendre demain.

Sur une base de démonstration neuve, cela représente 55 réservations. Les soldes sont ajustés avec les transferts, sans créer de crédits supplémentaires. Une relance ne double pas les débits et conserve les réservations déjà modifiées. Les exemples actifs sont ignorés si le solde disponible est insuffisant ou si un rendez-vous confirmé occupe déjà le créneau. L'ajout des échanges et des soldes est atomique et nécessite le replica set MongoDB fourni par Docker Compose.

Connectez-vous avec `sara@twiza.ma` et le mot de passe `Twiza123!`, puis ouvrez **Vue d'ensemble**, **Calendrier** ou **Mes réservations**. Les autres membres de démonstration utilisent le même mot de passe. Le démarrage normal du serveur ajoute uniquement les membres et les annonces ; l'activité est chargée explicitement avec `npm run seed`.

---

## API (aperçu)

| Module | Méthode | Route | Description |
|---|---|---|---|
| Auth | POST | `/api/auth/register` | Inscription |
| Auth | POST | `/api/auth/login` | Connexion |
| Profil | GET | `/api/users/me` | Mon profil |
| Profil | PUT | `/api/users/me` | Modifier mon profil |
| Profil | GET | `/api/users/:id` | Profil public |
| Annonces | GET | `/api/skills` | Liste avec filtres |
| Annonces | POST | `/api/skills` | Créer une annonce |
| Annonces | PUT / DELETE | `/api/skills/:id` | Modifier / supprimer |
| Réservations | POST | `/api/bookings` | Créer une réservation |
| Réservations | GET | `/api/bookings/me` | Mes réservations |
| Réservations | PATCH | `/api/bookings/:id/accept` | Accepter |
| Réservations | PATCH | `/api/bookings/:id/refuse` | Refuser |
| Réservations | PATCH | `/api/bookings/:id/cancel` | Annuler |
| Réservations | PATCH | `/api/bookings/:id/complete` | Terminer et transférer les crédits |
| Crédits | GET | `/api/transactions/me` | Historique |
| Avis | POST | `/api/reviews` | Laisser un avis |
| Avis | GET | `/api/reviews/user/:id` | Avis d'un membre |
| Admin | GET | `/api/admin/stats` | Statistiques |

---

## Modèles de données

| Modèle | Champs principaux |
|---|---|
| **User** | name, email, password (haché), city, bio, role, credits, averageRating |
| **Skill** | title, description, category, type (offre ou demande), owner, status |
| **Booking** | requester, provider, skill, date, duration, status |
| **Transaction** | from, to, hours, booking, createdAt |
| **Review** | author, target, booking, rating, comment |

### Règles métier clés
- Chaque nouvel utilisateur reçoit **2 crédits** de départ.
- Un utilisateur ne peut pas descendre sous **-3 crédits**.
- Le transfert de crédits utilise une **transaction MongoDB** (opération atomique).
- Un avis n'est possible que pour une réservation **terminée**, et **une seule fois** par participant.

---



Chacun peut intervenir sur toute la stack. Le rôle principal sert à répartir les issues.

### Workflow Git

1. Choisir une issue et se l'assigner.
2. Créer une branche depuis `develop` :
   ```bash
   git checkout develop
   git pull
   git checkout -b feature/12-page-annonces
   ```
3. Commiter régulièrement (voir convention ci-dessous).
4. Ouvrir une **Pull Request** vers `develop` avec `Closes #12` dans la description.
5. L'autre membre relit et valide avant le merge.
6. `main` ne reçoit que du code stable (fin de sprint).

### Branches

| Branche | Rôle |
|---|---|
| `main` | Version stable, déployée |
| `feature/<n°issue>-<nom>` | Nouvelle fonctionnalité |
| `fix/<n°issue>-<nom>` | Correction de bug |

### Convention de commits

```
feat: ajout de la route de connexion
fix: correction du calcul du solde
docs: mise à jour du README
style: ajustement des couleurs du menu
refactor: simplification du contrôleur de réservation
chore: ajout de la dépendance antd
```

---

## Feuille de route

| Sprint | Contenu |
|---|---|
| Sprint 0 | Mise en place du dépôt, serveur, client, thème |
| Sprint 1 | Authentification et profil |
| Sprint 2 | Annonces, recherche et filtres |
| Sprint 3 | Réservations et crédits-temps |
| Sprint 4 | Avis et réputation |
| Sprint 5 | Notifications, administration, données de démo, déploiement, présentation |

Le détail des tâches se trouve dans les **GitHub Issues** et les **Milestones** du dépôt.

---

## Évolutions possibles

- Messagerie privée entre membres
- Notifications en temps réel (Socket.io) et par email
- Matching intelligent entre offres et demandes
- Application mobile
- Partenariats avec des associations et des universités
- Version en arabe et en amazigh

---

## Licence

Projet académique réalisé dans le cadre du module **Développement MERN Stack**.

## Auteurs

- **Membre 1** : [@membre1](https://github.com/membre1)
- **Membre 2** : [@membre2](https://github.com/membre2)
