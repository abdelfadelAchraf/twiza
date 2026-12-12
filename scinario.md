# Twiza : workflow complet et scénario de bout en bout

Ce document décrit le fonctionnement complet de l'application, du premier compte créé jusqu'à l'administration, à travers **un scénario unique suivi pas à pas** : ce que fait l'utilisateur, ce que fait le système, quelles routes API sont appelées et comment évolue la base de données.

> **Parcours actuel** : une réservation part d'une offre précise. Les heures sont réservées dès la demande ; seul le demandeur confirme après la fin du créneau. Voir le README pour les règles d'annulation et les commandes de test. Les écrans de réservations et d'administration sont des onglets du tableau de bord.

---

## 1. Les acteurs

| Acteur | Rôle | Dans le scénario |
|---|---|---|
| **Visiteur** | Non connecté, découvre le site | Youssef avant son inscription |
| **Membre** | Connecté, offre et demande des services | Sara, Youssef, Karim |
| **Administrateur** | Supervise la plateforme | Admin Twiza |

Un même membre peut être **prestataire** (il rend un service) et **demandeur** (il en reçoit un).

---

## 2. Vue d'ensemble du parcours

```mermaid
flowchart TD
    A[Visiteur] --> B[Page d'accueil]
    B --> C[Inscription<br/>2 crédits offerts]
    C --> D[Tableau de bord]
    D --> E[Compléter son profil]
    D --> F[Publier une annonce<br/>offre ou demande]
    D --> G[Rechercher une annonce]
    G --> H[Réserver un service]
    F --> I[Recevoir une demande]
    H --> J{Le prestataire<br/>répond}
    I --> J
    J -->|Accepte| K[Rendez-vous confirmé]
    J -->|Refuse| L[Réservation refusée]
    K --> M[Le service a lieu]
    M --> N[Le demandeur confirme<br/>la fin du service]
    N --> O[Transfert atomique des crédits]
    O --> P[Avis croisés]
    P --> Q[Réputation mise à jour]
```

---

## 3. Règles métier

| Règle | Détail |
|---|---|
| **Monnaie** | 1 heure de service = 1 crédit-temps, quelle que soit la compétence |
| **Crédits de départ** | 2 crédits à l'inscription |
| **Dette autorisée** | Le solde ne peut pas descendre sous **-3 crédits** |
| **Crédits réservés** | Le solde disponible = solde - heures des réservations en attente ou acceptées |
| **Transfert des crédits** | Uniquement quand la réservation passe à *terminée*, dans une **transaction MongoDB** |
| **Qui confirme la fin** | Le **demandeur** (celui qui paie), uniquement après la fin du créneau |
| **Avis** | Possible seulement après une réservation *terminée*, **un avis par participant** et par réservation |
| **Auto-réservation** | Impossible de réserver sa propre annonce |
| **Conflits d'horaire** | Un prestataire ne peut pas avoir deux réservations acceptées au même créneau |
| **Compte suspendu** | Connexion et accès à l'API refusés |

---

## 4. Cycle de vie d'une réservation

```mermaid
stateDiagram-v2
    state "En attente (pending)" as EnAttente
    state "Acceptée (accepted)" as Acceptee
    state "Terminée (completed)" as Terminee
    state "Refusée (refused)" as Refusee
    state "Annulée (cancelled)" as Annulee

    [*] --> EnAttente : Le demandeur réserve
    EnAttente --> Acceptee : Le prestataire accepte
    EnAttente --> Refusee : Le prestataire refuse
    EnAttente --> Annulee : Le demandeur annule
    Acceptee --> Annulee : L'un des deux annule
    Acceptee --> Terminee : Le demandeur confirme après la date
    Terminee --> [*]
    Refusee --> [*]
    Annulee --> [*]
```

| Action | Qui | Statut de départ | Statut d'arrivée | Crédits |
|---|---|---|---|---|
| Réserver | Demandeur | (nouvelle) | En attente | Réservés, non débités |
| Accepter | Prestataire | En attente | Acceptée | Réservés |
| Refuser | Prestataire | En attente | Refusée | Libérés |
| Annuler | Demandeur ou prestataire | En attente ou Acceptée | Annulée | Libérés |
| Terminer | Demandeur | Acceptée (créneau terminé) | Terminée | **Transférés** |

---

## 5. Le scénario complet

### Personnages

| Membre | Ville | Profil | Rôle dans l'histoire |
|---|---|---|---|
| **Sara Benali** | Casablanca | Professeure d'anglais | Prestataire puis demandeuse |
| **Youssef El Amrani** | Berrechid | Étudiant en informatique | Demandeur |
| **Karim Alaoui** | Rabat | Designer et dépannage informatique | Prestataire |
| **Admin Twiza** | Casablanca | Administrateur | Supervise |

### Soldes au fil de l'histoire

| Étape | Sara | Youssef | Karim |
|---|---|---|---|
| Après inscriptions | 2h | 2h | 2h |
| Youssef réserve 2h (en attente) | 2h | 2h (dont 2h réservées) | 2h |
| Après la fin du cours d'anglais | **4h** | **0h** | 2h |
| Sara réserve 1h chez Karim, terminé | **3h** | 0h | **3h** |

La somme des crédits reste constante (6h au début, 6h à la fin) : chaque heure gagnée par l'un est une heure dépensée par l'autre.

---

### Étape 1 : Sara découvre Twiza et s'inscrit

**Ce que fait Sara**
1. Ouvre la page d'accueil et lit le concept (1 h = 1 crédit, aucun argent).
2. Clique sur **Rejoindre Twiza**, remplit nom, email, ville, mot de passe.

**Ce que fait le système**
- Le client valide les champs (email valide, 6 caractères minimum, confirmation du mot de passe).
- `POST /api/auth/register` : le serveur hache le mot de passe (bcrypt), crée l'utilisateur avec `credits: 2`, renvoie un **JWT** et l'utilisateur.
- Le client stocke le token, met à jour `AuthContext` et redirige vers `/dashboard`.

**Résultat**
- Notification à l'écran : « Compte créé : 2 crédits-temps vous sont offerts ! »
- Le tableau de bord affiche le solde **2h**, un profil complété à 50 %.

| Base de données | Valeur |
|---|---|
| `users` | Sara : `role: user`, `credits: 2`, `averageRating: 0` |

---

### Étape 2 : Sara complète son profil

**Ce que fait Sara** : va sur **Mon profil**, ajoute sa ville et une présentation (« Professeure d'anglais, je propose des cours de conversation »).

**Ce que fait le système** : `PUT /api/users/me` n'accepte que `name`, `city` et `bio`. Il est impossible de modifier ses crédits ou son rôle par cette route. Le profil passe à 100 % sur le tableau de bord.

---

### Étape 3 : Sara publie une offre

**Ce que fait Sara** : **Annonces → Nouvelle annonce** : titre « Cours de conversation en anglais », catégorie *Langues*, type *Offre*, ville *Casablanca*.

**Ce que fait le système**
- `POST /api/skills` (route protégée) : l'annonce est liée à Sara (`owner`) avec le statut `active`.
- Elle apparaît dans le catalogue public.

| Base de données | Valeur |
|---|---|
| `skills` | `{ title, category: "Langues", type: "offer", owner: Sara, status: "active" }` |

---

### Étape 4 : Youssef s'inscrit, cherche et trouve l'offre

**Ce que fait Youssef**
1. S'inscrit (mêmes étapes que Sara) : solde **2h**.
2. Ouvre **Annonces**, tape « anglais » et filtre par catégorie *Langues*.
3. Ouvre l'annonce de Sara, puis consulte son profil public (note, présentation).

**Ce que fait le système**
- `GET /api/skills?q=anglais&category=Langues&type=offer&page=1` : seules les annonces actives sont renvoyées, paginées, les plus récentes d'abord.
- `GET /api/users/:id` : profil public sans email ni mot de passe.

---

### Étape 5 : Youssef réserve 2 heures

**Ce que fait Youssef** : clique sur **Réserver**, choisit samedi à 15h, durée 2h, ajoute un message (« Je veux préparer un entretien en anglais »).

**Ce que fait le système** : `POST /api/bookings` vérifie dans l'ordre :

| Contrôle | Résultat ici |
|---|---|
| Utilisateur connecté | OK |
| Ce n'est pas sa propre annonce | OK (Sara ≠ Youssef) |
| Date dans le futur, durée > 0 | OK |
| Solde disponible : 2 - 2 = 0 ≥ -3 | OK |
| Pas de conflit d'horaire chez Sara | OK |

La réservation est créée avec le statut `pending`. **Aucun crédit n'est encore transféré**, mais 2h sont réservées.

**Notification** pour Sara : « Youssef demande 2h de cours d'anglais ».

| Base de données | Valeur |
|---|---|
| `bookings` | `{ requester: Youssef, provider: Sara, skill, date, duration: 2, status: "pending" }` |
| `notifications` | Pour Sara, non lue |

---

### Étape 6 : Sara accepte

**Ce que fait Sara** : voit la pastille sur la cloche, ouvre **Réservations → Reçues**, clique sur **Accepter** puis confirme.

**Ce que fait le système** : `PATCH /api/bookings/:id/accept`
- Seule Sara (prestataire) peut le faire.
- La réservation doit être `pending`.
- Vérification qu'aucune autre réservation acceptée de Sara ne chevauche ce créneau.
- Statut : `accepted`. Notification pour Youssef.

> **Variantes** : Sara **refuse** (`refused`, les 2h de Youssef sont libérées) ou Youssef **annule** avant le rendez-vous (`cancelled`).

---

### Étape 7 : le cours a lieu, Youssef confirme

**Ce qui se passe hors application** : Sara et Youssef se retrouvent samedi à 15h pour les 2 heures de cours.

**Ce que fait Youssef** : après la fin du créneau, il clique sur **Terminer le service**.

**Pourquoi le demandeur confirme** : c'est lui qui paie. Le prestataire ne peut donc pas s'attribuer des crédits sans que le service ait réellement eu lieu. Le bouton n'apparaît qu'après la fin du créneau.

---

### Étape 8 : transfert atomique des crédits (le cœur de Twiza)

`PATCH /api/bookings/:id/complete` exécute **toutes** les opérations suivantes dans **une seule transaction MongoDB** :

```mermaid
sequenceDiagram
    participant Y as Youssef (client)
    participant API as API Express
    participant DB as MongoDB (session)

    Y->>API: PATCH /bookings/:id/complete
    API->>API: Vérifie statut accepted, créneau terminé, demandeur
    API->>DB: startSession + withTransaction
    DB->>DB: Youssef : credits - 2
    DB->>DB: Sara : credits + 2
    DB->>DB: Crée la Transaction (de Youssef vers Sara, 2h)
    DB->>DB: Booking : status completed
    alt Tout réussit
        DB-->>API: commit
        API-->>Y: 200 OK + soldes à jour
    else Une étape échoue
        DB-->>API: rollback (rien n'est modifié)
        API-->>Y: Erreur
    end
```

**Garanties**
- Si une seule opération échoue, **rien** n'est modifié (rollback) : pas de crédits perdus ni créés.
- Un second appel sur la même réservation est refusé (déjà `completed`), donc **aucun double transfert**.

| Base de données | Avant | Après |
|---|---|---|
| `users` Youssef | `credits: 2` | `credits: 0` |
| `users` Sara | `credits: 2` | `credits: 4` |
| `bookings` | `accepted` | `completed` |
| `transactions` | (aucune) | `{ from: Youssef, to: Sara, hours: 2, booking }` |

**Côté interface** : le solde de Youssef passe à **0h**, celui de Sara à **4h**. Les deux voient la ligne dans **Portefeuille → Historique** (Sara en vert « +2h », Youssef en rouge « -2h »). Notification pour Sara.

---

### Étape 9 : avis croisés

**Ce que font Youssef et Sara** : sur la réservation terminée, le bouton **Laisser un avis** s'affiche. Youssef donne 5 étoiles à Sara (« Très pédagogue ! »), Sara donne 5 étoiles à Youssef.

**Ce que fait le système** : `POST /api/reviews`
- Vérifie que la réservation est `completed` et que l'auteur y a participé.
- Un index unique empêche un second avis du même auteur sur la même réservation.
- Recalcule `averageRating` et `ratingCount` de la personne notée.

**Résultat** : Sara affiche **5,0 / 5 (1 avis)** sur son profil, sur ses annonces et sur son tableau de bord.

---

### Étape 10 : Sara dépense ses crédits

**Ce que fait Sara** : avec ses **4h**, elle cherche « informatique » et trouve l'offre de Karim *Dépannage informatique*. Elle réserve **1h**. Karim accepte. Après l'intervention, Sara confirme.

**Résultat** : transfert atomique de 1 crédit. Sara passe à **3h**, Karim à **3h**. La boucle est bouclée : Sara a **gagné** du temps en enseignant, puis l'a **dépensé** en recevant de l'aide, sans aucun argent.

---

### Étape 11 : cas limites rencontrés dans l'histoire

| Situation | Comportement |
|---|---|
| Youssef (0h) veut réserver 1h chez Karim | Autorisé : 0 - 1 = -1 ≥ -3 (dette limitée) |
| Youssef essaie ensuite de réserver 3h de plus | Refusé : le solde disponible passerait sous -3h |
| Quelqu'un tente de réserver sa propre annonce | Refusé |
| Karim a déjà un rendez-vous accepté à 15h samedi | La seconde acceptation sur ce créneau est refusée |
| Un utilisateur sans token appelle l'API | `401 Non autorisé` |
| Un membre appelle une route admin | `403 Accès interdit` |
| Le token expire pendant la navigation | Le client déconnecte et redirige vers `/login` |
| L'avis est envoyé deux fois | Refusé (index unique) |
| Le transfert est relancé sur une réservation terminée | Refusé (pas de double débit) |

---

### Étape 12 : l'administrateur supervise

**Ce que fait l'admin** : se connecte avec `admin@twiza.ma` et accède à **Administration** (visible uniquement pour le rôle `admin`).

| Fonction | Route API | Effet |
|---|---|---|
| Statistiques | `GET /api/admin/stats` | Membres, annonces, **heures échangées**, catégories les plus demandées |
| Liste des membres | `GET /api/admin/users` | Consultation et recherche |
| Suspendre un membre | `PATCH /api/admin/users/:id/suspend` | Le membre ne peut plus se connecter |
| Modérer une annonce | `DELETE /api/admin/skills/:id` | L'annonce disparaît du catalogue |

Dans notre histoire, le tableau de bord admin affiche : **3 membres, 2 annonces, 3 heures échangées**, catégories : *Langues* et *Informatique*.

---

## 6. Correspondance écrans, routes API et modules

| Étape | Écran (client) | Route API | Module |
|---|---|---|---|
| Découverte | `/` | (aucune) | Accueil |
| Inscription | `/register` | `POST /api/auth/register` | Authentification |
| Connexion | `/login` | `POST /api/auth/login` | Authentification |
| Session | toutes les pages privées | `GET /api/auth/me` | Authentification |
| Tableau de bord | `/dashboard` | (données du profil) | Tableau de bord |
| Profil | `/profile`, `/users/:id` | `GET` et `PUT /api/users/me`, `GET /api/users/:id` | Profil |
| Annonces | `/skills` | `GET`, `POST`, `PUT`, `DELETE /api/skills` | Compétences |
| Réservations | `/bookings` | `POST /api/bookings`, `PATCH .../accept`, `.../refuse`, `.../cancel`, `.../complete` | Réservation |
| Portefeuille | `/wallet` | `GET /api/transactions/me` | Crédits-temps |
| Avis | `/reviews` | `POST /api/reviews`, `GET /api/reviews/user/:id` | Avis |
| Notifications | cloche de l'en-tête | `GET /api/notifications/me` | Notifications |
| Administration | `/admin` | `GET /api/admin/stats`, `GET /api/admin/users` | Administration |

---

## 7. Notifications générées par le scénario

| Événement | Destinataire | Message |
|---|---|---|
| Nouvelle réservation | Prestataire | « Youssef demande 2h de cours d'anglais » |
| Réservation acceptée | Demandeur | « Sara a accepté votre demande » |
| Réservation refusée | Demandeur | « Sara a refusé votre demande » |
| Réservation annulée | L'autre participant | « La réservation a été annulée » |
| Service terminé et crédits transférés | Prestataire | « Vous avez gagné 2 crédits » |
| Nouvel avis | Personne notée | « Youssef vous a laissé un avis » |

---

## 8. Script de démonstration (5 minutes)

Préparez les comptes avec `npm run seed` : `admin@twiza.ma`, `sara@twiza.ma`, `youssef@twiza.ma`, `karim@twiza.ma`.
Ouvrez **deux navigateurs** (ou un navigateur normal et une fenêtre privée) pour jouer deux membres en parallèle.

| Temps | Action | Message à faire passer |
|---|---|---|
| 0:00 | Page d'accueil | Le problème, l'origine du nom **Twiza**, le principe 1 h = 1 crédit |
| 0:45 | Inscription d'un nouveau membre | 2 crédits offerts, validation des formulaires |
| 1:15 | Connexion de Sara : tableau de bord et profil | Interface organisée, solde en safran, JWT et routes protégées |
| 1:45 | Sara publie une offre | Catalogue et catégories |
| 2:15 | Youssef (autre fenêtre) cherche et réserve 2h | Recherche, filtres, contrôle du solde |
| 2:45 | Sara accepte | Cycle de vie d'une réservation, notification |
| 3:15 | Youssef termine le service | **Transaction atomique MongoDB** (point technique fort) |
| 3:45 | Portefeuille des deux membres | Historique, la somme des crédits est conservée |
| 4:15 | Avis croisés | Réputation et confiance |
| 4:40 | Connexion admin : statistiques | Rôles et supervision |
| 5:00 | Conclusion | Évolutions : messagerie, matching, application mobile |

**Plan B** : enregistrez une vidéo de ce parcours et gardez un jeu de données de démonstration en local au cas où la connexion Internet ou Atlas serait indisponible.

---

## 9. Points techniques à mettre en avant devant le jury

1. **Architecture MERN** complète avec séparation client / API / base de données.
2. **Authentification JWT** avec mots de passe hachés et routes protégées par rôle.
3. **Transaction MongoDB atomique** pour le transfert de crédits (rollback en cas d'échec, pas de double transfert).
4. **Règles métier** explicites : dette limitée, crédits réservés, absence de conflits d'horaire.
5. **Machine à états** pour les réservations, avec transitions contrôlées côté serveur.
6. **Interface moderne** : page d'accueil, tableau de bord avec barre latérale, design système en Tailwind CSS.
7. **Gestion des erreurs** centralisée et messages clairs pour l'utilisateur.