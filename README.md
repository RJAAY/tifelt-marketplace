# TIFELT — Marketplace d'artisanat marocain

TIFELT est une plateforme e-commerce full-stack qui connecte directement les artisans tisserands marocains avec des acheteurs du monde entier, sans intermédiaire. Le nom signifie "tapis" en amazigh.

## Apercu

| Landing page                                 | Catalogue                                   |
| -------------------------------------------- | ------------------------------------------- |
| ![Landing page](screenshots/LandingPage.png) | ![Catalogue](screenshots/PageCatalogue.png) |

| Page produit                             | Enchere en direct                   |
| ---------------------------------------- | ----------------------------------- |
| ![Page produit](screenshots/produit.png) | ![Enchere](screenshots/enchere.png) |

| Dashboard admin                                    | Dashboard artisan                                      | Dashboard client                                     |
| -------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------- |
| ![Dashboard admin](screenshots/DashboardAdmin.png) | ![Dashboard artisan](screenshots/DashboardArtisan.png) | ![Dashboard client](screenshots/DashboardClient.png) |

## Fonctionnalités

**Authentification & rôles**

- Inscription / connexion avec JWT (cookies httpOnly)
- Trois rôles : Client, Artisan, Admin
- Validation manuelle des comptes artisans par l'admin

**Catalogue produits**

- CRUD complet côté artisan avec upload d'images (Cloudinary)
- Recherche textuelle, filtres (région, prix, enchères), tri, pagination

**Commandes**

- Panier persistant, tunnel de commande complet
- Suivi de statut en temps réel avec historique
- Vue dédiée artisan pour gérer les commandes reçues

**Enchères en temps réel**

- Système d'enchères avec Socket.io (mises à jour instantanées sans rechargement)
- Compte à rebours synchronisé, clôture automatique côté serveur
- Historique des offres en direct

**Avis & profils artisans**

- Système de notation et commentaires (réservé aux acheteurs ayant reçu le produit)
- Note moyenne recalculée automatiquement par produit et par artisan
- Page boutique publique par artisan avec biographie et catalogue dédié

**Dashboards**

- Client : commandes, profil
- Artisan : produits, commandes reçues, enchères, statistiques
- Admin : gestion utilisateurs, validation artisans, vue globale

## Stack technique

**Frontend** : React (Vite), React Router, Tailwind CSS, Axios, Socket.io-client

**Backend** : Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, Socket.io, Cloudinary

**Architecture** : API REST modulaire (MVC par domaine métier : auth, products, orders, auctions), prête à être extraite en microservices si besoin

## Structure du projet

```
tifelt/
├── client/                 # Application React (Vite)
│   └── src/
│       ├── components/     # Composants réutilisables (Navbar, Footer...)
│       ├── context/        # AuthContext, PanierContext, SocketContext
│       ├── pages/          # Pages de l'application
│       │   └── dashboard/  # Dashboards par rôle
│       └── api/            # Configuration Axios
│
└── server/                 # API Express
    ├── modules/
    │   ├── auth/
    │   ├── products/
    │   ├── categories/
    │   ├── orders/
    │   └── auctions/
    ├── middleware/          # Auth (JWT), gestion des erreurs
    └── config/              # MongoDB, Cloudinary
```

## Installation locale

### Prérequis

- Node.js 18+
- Un compte MongoDB Atlas (gratuit)
- Un compte Cloudinary (gratuit)

### Backend

```bash
cd server
npm install
```

Créer un fichier `.env` à la racine de `server/` :

```
NODE_ENV=development
PORT=5000
MONGO_URI=votre_chaine_de_connexion_mongodb
JWT_SECRET=votre_secret_jwt
JWT_EXPIRE=30d
CLOUDINARY_CLOUD_NAME=votre_cloud_name
CLOUDINARY_API_KEY=votre_api_key
CLOUDINARY_API_SECRET=votre_api_secret
```

```bash
npm run dev
```

### Données de démonstration

MongoDB ne nécessite pas de migrations (contrairement à SQL) : les collections sont créées automatiquement par Mongoose dès la première insertion. Pour peupler rapidement la base avec des données de test :

```bash
cd server
npm run seed
```

Ce script crée : 1 admin, 3 artisans validés, 1 artisan en attente de validation, 2 clients, 6 produits et 1 enchère active. Les identifiants de test s'affichent dans le terminal après exécution.

**Comptes de démonstration :**

| Rôle    | Email            | Mot de passe |
| ------- | ---------------- | ------------ |
| Admin   | admin@tifelt.ma  | admin12345   |
| Artisan | hassan@tifelt.ma | artisan123   |
| Client  | sophie@tifelt.ma | client1234   |

### Frontend

```bash
cd client
npm install
npm run dev
```

L'application est accessible sur `http://localhost:5173`, l'API sur `http://localhost:5000`.

## Modèle de données

Le schéma MongoDB utilise des sous-documents embarqués (profil artisan dans `User`, articles dans `Order`) plutôt que des jointures systématiques, conformément aux bonnes pratiques NoSQL.

Collections principales : `User`, `Product`, `Category`, `Order`, `Auction`, `Bid`.

## Pistes d'amélioration

- Paiement en ligne
- Notifications temps réel (nouvelles offres suivies, mise à jour commande)
- Lien automatique entre une enchère remportée et la création de commande
- Internationalisation (FR / EN / AR)

## Auteur

Ranya JAIDANE.
