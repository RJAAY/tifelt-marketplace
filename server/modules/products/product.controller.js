import asyncHandler from "express-async-handler";
import Product from "./product.model.js";
import cloudinary from "../../config/cloudinary.js";

// Upload une image base64 sur Cloudinary
const uploadImageBase64 = async (base64String) => {
  const resultat = await cloudinary.uploader.upload(base64String, {
    folder: "tifelt/produits",
  });
  return {
    url: resultat.secure_url,
    publicId: resultat.public_id,
  };
};

// @desc    Recuperer tous les produits avec filtres et pagination
// @route   GET /api/products
// @access  Public
const getProduits = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limite = Number(req.query.limite) || 12;
  const skip = (page - 1) * limite;

  const filtre = { statut: "actif" };

  if (req.query.recherche) {
    const motCle = req.query.recherche.trim();
    filtre.$or = [
      { nom: { $regex: motCle, $options: "i" } },
      { description: { $regex: motCle, $options: "i" } },
      { region: { $regex: motCle, $options: "i" } },
      { matiere: { $regex: motCle, $options: "i" } },
      { tags: { $regex: motCle, $options: "i" } },
    ];
  }
  if (req.query.region) filtre.region = req.query.region;
  if (req.query.categorie) filtre.categorie = req.query.categorie;
  if (req.query.prixMin || req.query.prixMax) {
    filtre.prix = {};
    if (req.query.prixMin) filtre.prix.$gte = Number(req.query.prixMin);
    if (req.query.prixMax) filtre.prix.$lte = Number(req.query.prixMax);
  }
  if (req.query.enEnchere === "true") filtre.enEnchere = true;

  let tri = { createdAt: -1 };
  if (req.query.tri === "prix_asc") tri = { prix: 1 };
  if (req.query.tri === "prix_desc") tri = { prix: -1 };
  if (req.query.tri === "note") tri = { noteMoyenne: -1 };

  const total = await Product.countDocuments(filtre);
  const produits = await Product.find(filtre)
    .populate("artisan", "prenom nom artisanProfil")
    .populate("categorie", "nom")
    .sort(tri)
    .skip(skip)
    .limit(limite);

  res.json({ produits, page, pages: Math.ceil(total / limite), total });
});

// @desc    Recuperer un produit par son ID
// @route   GET /api/products/:id
// @access  Public
const getProduitParId = asyncHandler(async (req, res) => {
  const produit = await Product.findById(req.params.id)
    .populate("artisan", "prenom nom ville artisanProfil")
    .populate("categorie", "nom");

  if (!produit) {
    res.status(404);
    throw new Error("Produit introuvable");
  }
  res.json(produit);
});

// @desc    Creer un nouveau produit
// @route   POST /api/products
// @access  Prive - Artisan
const creerProduit = asyncHandler(async (req, res) => {
  const {
    nom,
    description,
    prix,
    stock,
    region,
    matiere,
    longueur,
    largeur,
    tempsFabrication,
    tags,
    categorie,
    images, // tableau de chaines base64
  } = req.body;

  // Upload des images sur Cloudinary
  let imagesUploaded = [];
  if (images && images.length > 0) {
    for (const base64 of images) {
      const img = await uploadImageBase64(base64);
      imagesUploaded.push(img);
    }
  }

  const produit = await Product.create({
    artisan: req.user._id,
    categorie: categorie || null,
    nom,
    description,
    prix: Number(prix),
    stock: Number(stock),
    images: imagesUploaded,
    region,
    matiere,
    dimensions: {
      longueur: longueur ? Number(longueur) : undefined,
      largeur: largeur ? Number(largeur) : undefined,
    },
    tempsFabrication,
    tags: tags
      ? tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [],
  });

  res.status(201).json(produit);
});

// @desc    Modifier un produit
// @route   PUT /api/products/:id
// @access  Prive - Artisan proprietaire
const modifierProduit = asyncHandler(async (req, res) => {
  const produit = await Product.findById(req.params.id);

  if (!produit) {
    res.status(404);
    throw new Error("Produit introuvable");
  }

  if (produit.artisan.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Non autorise");
  }

  const {
    nom,
    description,
    prix,
    stock,
    region,
    matiere,
    longueur,
    largeur,
    tempsFabrication,
    tags,
    statut,
    categorie,
    images,
  } = req.body;

  produit.nom = nom || produit.nom;
  produit.description = description || produit.description;
  produit.prix = prix ? Number(prix) : produit.prix;
  produit.stock = stock !== undefined ? Number(stock) : produit.stock;
  produit.region = region || produit.region;
  produit.matiere = matiere || produit.matiere;
  produit.tempsFabrication = tempsFabrication || produit.tempsFabrication;
  produit.statut = statut || produit.statut;
  produit.categorie = categorie || produit.categorie;
  produit.tags = tags
    ? tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : produit.tags;

  if (longueur || largeur) {
    produit.dimensions = {
      longueur: longueur ? Number(longueur) : produit.dimensions?.longueur,
      largeur: largeur ? Number(largeur) : produit.dimensions?.largeur,
    };
  }

  if (images && images.length > 0) {
    for (const base64 of images) {
      const img = await uploadImageBase64(base64);
      produit.images.push(img);
    }
  }

  const produitMisAJour = await produit.save();
  res.json(produitMisAJour);
});

// @desc    Supprimer un produit
// @route   DELETE /api/products/:id
// @access  Prive - Artisan proprietaire ou Admin
const supprimerProduit = asyncHandler(async (req, res) => {
  const produit = await Product.findById(req.params.id);

  if (!produit) {
    res.status(404);
    throw new Error("Produit introuvable");
  }

  const estProprietaire =
    produit.artisan.toString() === req.user._id.toString();
  const estAdmin = req.user.role === "admin";

  if (!estProprietaire && !estAdmin) {
    res.status(403);
    throw new Error("Non autorise");
  }

  for (const image of produit.images) {
    if (image.publicId) {
      await cloudinary.uploader.destroy(image.publicId);
    }
  }

  await produit.deleteOne();
  res.json({ message: "Produit supprime avec succes" });
});

// @desc    Recuperer les produits de l artisan connecte
// @route   GET /api/products/mes-produits
// @access  Prive - Artisan
const getMesProduits = asyncHandler(async (req, res) => {
  const produits = await Product.find({ artisan: req.user._id })
    .populate("categorie", "nom")
    .sort({ createdAt: -1 });
  res.json(produits);
});

export {
  getProduits,
  getProduitParId,
  creerProduit,
  modifierProduit,
  supprimerProduit,
  getMesProduits,
};
