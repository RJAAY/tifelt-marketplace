import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import User from "./auth.model.js";

const envoyerTokenCookie = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });

  res.cookie("jwt", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
};

// @desc    Inscrire un nouvel utilisateur
// @route   POST /api/auth/inscription
// @access  Public
const inscrire = asyncHandler(async (req, res) => {
  const {
    prenom,
    nom,
    email,
    motDePasse,
    role,
    ville,
    telephone,
    region,
    specialite,
    experience,
    bio,
  } = req.body;

  const utilisateurExistant = await User.findOne({ email });
  if (utilisateurExistant) {
    res.status(400);
    throw new Error("Cet email est deja utilise");
  }

  const donneesUtilisateur = {
    prenom,
    nom,
    email,
    motDePasse,
    role: role === "artisan" ? "artisan" : "client",
    ville,
    telephone,
  };

  if (role === "artisan") {
    donneesUtilisateur.artisanProfil = {
      region,
      specialite,
      experience: Number(experience),
      bio,
      statut: "en_attente",
    };
  }

  const utilisateur = await User.create(donneesUtilisateur);

  if (utilisateur) {
    envoyerTokenCookie(res, utilisateur._id);

    // On renvoie uniquement les donnees necessaires, JAMAIS le mot de passe
    res.status(201).json({
      _id: utilisateur._id,
      prenom: utilisateur.prenom,
      nom: utilisateur.nom,
      email: utilisateur.email,
      role: utilisateur.role,
      ville: utilisateur.ville,
      artisanProfil: utilisateur.artisanProfil,
    });
  } else {
    res.status(400);
    throw new Error("Donnees utilisateur invalides");
  }
});

// @desc    Connecter un utilisateur
// @route   POST /api/auth/connexion
// @access  Public
const connecter = asyncHandler(async (req, res) => {
  const { email, motDePasse } = req.body;

  if (!email || !motDePasse) {
    res.status(400);
    throw new Error("Email et mot de passe requis");
  }

  const utilisateur = await User.findOne({ email });

  if (!utilisateur) {
    res.status(401);
    throw new Error("Email ou mot de passe incorrect");
  }

  const motDePasseValide = await utilisateur.comparerMotDePasse(motDePasse);

  if (!motDePasseValide) {
    res.status(401);
    throw new Error("Email ou mot de passe incorrect");
  }

  envoyerTokenCookie(res, utilisateur._id);

  res.json({
    _id: utilisateur._id,
    prenom: utilisateur.prenom,
    nom: utilisateur.nom,
    email: utilisateur.email,
    role: utilisateur.role,
    ville: utilisateur.ville,
    artisanProfil: utilisateur.artisanProfil,
  });
});

// @desc    Deconnecter un utilisateur
// @route   POST /api/auth/deconnexion
// @access  Private
const deconnecter = asyncHandler(async (req, res) => {
  res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0),
  });
  res.json({ message: "Deconnexion reussie" });
});

// @desc    Recuperer le profil de l utilisateur connecte
// @route   GET /api/auth/profil
// @access  Private
const getProfil = asyncHandler(async (req, res) => {
  const utilisateur = await User.findById(req.user._id).select("-motDePasse");
  if (utilisateur) {
    res.json(utilisateur);
  } else {
    res.status(404);
    throw new Error("Utilisateur introuvable");
  }
});

// @desc    Recuperer tous les utilisateurs
// @route   GET /api/auth/utilisateurs
// @access  Prive - Admin
const getUtilisateurs = asyncHandler(async (req, res) => {
  const utilisateurs = await User.find()
    .select("-motDePasse")
    .sort({ createdAt: -1 });
  res.json(utilisateurs);
});

// @desc    Valider un artisan
// @route   PUT /api/auth/utilisateurs/:id/valider
// @access  Prive - Admin
const validerArtisan = asyncHandler(async (req, res) => {
  const utilisateur = await User.findById(req.params.id);
  if (!utilisateur) {
    res.status(404);
    throw new Error("Utilisateur introuvable");
  }
  if (utilisateur.role !== "artisan") {
    res.status(400);
    throw new Error("Cet utilisateur n est pas un artisan");
  }
  utilisateur.artisanProfil.statut = "valide";
  utilisateur.artisanProfil.badge = true;
  await utilisateur.save();
  res.json({ message: "Artisan valide avec succes" });
});

// @desc    Modifier le profil de l utilisateur connecte
// @route   PUT /api/auth/profil
// @access  Prive
const modifierProfil = asyncHandler(async (req, res) => {
  const utilisateur = await User.findById(req.user._id);

  if (!utilisateur) {
    res.status(404);
    throw new Error("Utilisateur introuvable");
  }

  const {
    prenom,
    nom,
    ville,
    telephone,
    region,
    specialite,
    experience,
    bio,
    motDePasse,
    nouveauMotDePasse,
  } = req.body;

  // Champs communs
  utilisateur.prenom = prenom || utilisateur.prenom;
  utilisateur.nom = nom || utilisateur.nom;
  utilisateur.ville = ville || utilisateur.ville;
  utilisateur.telephone = telephone || utilisateur.telephone;

  // Champs artisan
  if (utilisateur.role === "artisan") {
    utilisateur.artisanProfil.region =
      region || utilisateur.artisanProfil.region;
    utilisateur.artisanProfil.specialite =
      specialite || utilisateur.artisanProfil.specialite;
    utilisateur.artisanProfil.experience = experience
      ? Number(experience)
      : utilisateur.artisanProfil.experience;
    utilisateur.artisanProfil.bio =
      bio !== undefined ? bio : utilisateur.artisanProfil.bio;
  }

  // Changement de mot de passe
  if (nouveauMotDePasse) {
    if (!motDePasse) {
      res.status(400);
      throw new Error("Veuillez fournir votre mot de passe actuel");
    }
    const motDePasseValide = await utilisateur.comparerMotDePasse(motDePasse);
    if (!motDePasseValide) {
      res.status(401);
      throw new Error("Mot de passe actuel incorrect");
    }
    if (nouveauMotDePasse.length < 8) {
      res.status(400);
      throw new Error(
        "Le nouveau mot de passe doit contenir au moins 8 caracteres",
      );
    }
    utilisateur.motDePasse = nouveauMotDePasse;
  }

  const utilisateurMisAJour = await utilisateur.save();

  res.json({
    _id: utilisateurMisAJour._id,
    prenom: utilisateurMisAJour.prenom,
    nom: utilisateurMisAJour.nom,
    email: utilisateurMisAJour.email,
    role: utilisateurMisAJour.role,
    ville: utilisateurMisAJour.ville,
    telephone: utilisateurMisAJour.telephone,
    artisanProfil: utilisateurMisAJour.artisanProfil,
  });
});

// @desc    Recuperer le profil public d un artisan avec ses produits
// @route   GET /api/auth/artisans/:id
// @access  Public
const getProfilArtisanPublic = asyncHandler(async (req, res) => {
  const artisan = await User.findOne({
    _id: req.params.id,
    role: "artisan",
  }).select("-motDePasse");

  if (!artisan) {
    res.status(404);
    throw new Error("Artisan introuvable");
  }

  res.json(artisan);
});

// @desc    Recuperer tous les artisans verifies (annuaire public)
// @route   GET /api/auth/artisans
// @access  Public
const getArtisans = asyncHandler(async (req, res) => {
  const filtre = { role: "artisan" };
  if (req.query.region) filtre["artisanProfil.region"] = req.query.region;
  if (req.query.specialite)
    filtre["artisanProfil.specialite"] = req.query.specialite;

  const artisans = await User.find(filtre)
    .select("-motDePasse")
    .sort({ "artisanProfil.noteMoyenne": -1 });

  res.json(artisans);
});

export {
  inscrire,
  connecter,
  deconnecter,
  getProfil,
  getUtilisateurs,
  validerArtisan,
  modifierProfil,
  getProfilArtisanPublic,
  getArtisans,
};
