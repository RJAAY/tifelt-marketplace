import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../modules/auth/auth.model.js";
import Category from "../modules/categories/category.model.js";
import Product from "../modules/products/product.model.js";
import Auction from "../modules/auctions/auction.model.js";

dotenv.config();

// Images de demonstration (Unsplash, libres de droits)
const imageTapis1 =
  "https://images.unsplash.com/photo-1600166898405-da9535204843?w=800";
const imageTapis2 =
  "https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=800";
const imageTapis3 =
  "https://images.unsplash.com/photo-1534889156217-d643df14f14a?q=80&w=464&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D?w=800";
const imageTapis4 =
  "https://plus.unsplash.com/premium_photo-1725572259393-11b98c82dcc0?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D?w=800";

const seed = async () => {
  try {
    await connectDB();
    console.log("Connexion etablie, suppression des anciennes donnees...");

    // Nettoyage complet avant de re-seed
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Auction.deleteMany({});

    console.log("Creation des categories...");
    const categories = await Category.insertMany([
      { nom: "Tapis Berbere", description: "Tapis traditionnels berberes" },
      { nom: "Kilim", description: "Tapis tisses a plat" },
      {
        nom: "Beni Ourain",
        description: "Tapis en laine naturelle du Moyen Atlas",
      },
      {
        nom: "Boucherouite",
        description: "Tapis en fibres recyclees colorees",
      },
    ]);

    console.log("Creation des utilisateurs...");

    // Admin
    const admin = await User.create({
      prenom: "Admin",
      nom: "TIFELT",
      email: "admin@tifelt.ma",
      motDePasse: "admin12345",
      role: "admin",
      ville: "Rabat",
    });

    // Artisans valides
    const hassan = await User.create({
      prenom: "Hassan",
      nom: "Ait Brahim",
      email: "hassan@tifelt.ma",
      motDePasse: "artisan123",
      role: "artisan",
      ville: "Azilal",
      telephone: "+212612345678",
      artisanProfil: {
        region: "Beni Mellal-Khenifra",
        specialite: "Tapis Berbere",
        experience: 15,
        bio: "Artisan de 3e generation, je perpetue un savoir-faire familial vieux de plus de 80 ans. Chaque piece est tissee a la main avec de la laine de mouton locale.",
        statut: "valide",
        badge: true,
      },
    });

    const fatima = await User.create({
      prenom: "Fatima",
      nom: "Ouhaddou",
      email: "fatima@tifelt.ma",
      motDePasse: "artisan123",
      role: "artisan",
      ville: "Taznakht",
      telephone: "+212623456789",
      artisanProfil: {
        region: "Souss-Massa",
        specialite: "Taznakht",
        experience: 10,
        bio: "Je dirige un atelier cooperatif de 6 femmes tisserandes. Mes motifs geometriques s inspirent des tatouages amazighs traditionnels.",
        statut: "valide",
        badge: true,
      },
    });

    const mohammed = await User.create({
      prenom: "Mohammed",
      nom: "Zouggari",
      email: "mohammed@tifelt.ma",
      motDePasse: "artisan123",
      role: "artisan",
      ville: "Midelt",
      telephone: "+212634567890",
      artisanProfil: {
        region: "Draa-Tafilalet",
        specialite: "Beni Ourain",
        experience: 20,
        bio: "Specialiste des tapis en laine naturelle non teintee. Je selectionne moi-meme la laine des troupeaux locaux pour garantir une qualite exceptionnelle.",
        statut: "valide",
        badge: true,
      },
    });

    // Un artisan en attente de validation (pour tester le dashboard admin)
    await User.create({
      prenom: "Khadija",
      nom: "Amrani",
      email: "khadija@tifelt.ma",
      motDePasse: "artisan123",
      role: "artisan",
      ville: "Marrakech",
      artisanProfil: {
        region: "Marrakech-Safi",
        specialite: "Kilim",
        experience: 5,
        bio: "Jeune artisane passionnee par le tissage traditionnel.",
        statut: "en_attente",
        badge: false,
      },
    });

    // Clients
    const client1 = await User.create({
      prenom: "Sophie",
      nom: "Marchand",
      email: "sophie@tifelt.ma",
      motDePasse: "client1234",
      role: "client",
      ville: "Casablanca",
      telephone: "+212645678901",
    });

    await User.create({
      prenom: "Karim",
      nom: "Benali",
      email: "karim@tifelt.ma",
      motDePasse: "client1234",
      role: "client",
      ville: "Fes",
      telephone: "+212656789012",
    });

    console.log("Creation des produits...");

    const produits = await Product.insertMany([
      {
        artisan: hassan._id,
        categorie: categories[2]._id, // Beni Ourain
        nom: "Tapis Beni Ourain Blanc",
        description:
          "Magnifique tapis en laine naturelle non teintee, tisse a la main selon la tradition du Moyen Atlas. Motifs geometriques discrets, parfait pour un salon contemporain.",
        prix: 1200,
        stock: 1,
        images: [{ url: imageTapis1, publicId: "" }],
        region: "Moyen Atlas",
        matiere: "Laine naturelle",
        dimensions: { longueur: 200, largeur: 150 },
        tempsFabrication: "3 mois",
        tags: ["berbere", "laine", "blanc", "geometrique"],
        statut: "actif",
      },
      {
        artisan: hassan._id,
        categorie: categories[0]._id,
        nom: "Tapis Berbere Azilal",
        description:
          "Tapis coloré tisse dans la region d Azilal, melange de laine et coton aux motifs vifs et joyeux.",
        prix: 890,
        stock: 2,
        images: [{ url: imageTapis2, publicId: "" }],
        region: "Azilal",
        matiere: "Laine et coton",
        dimensions: { longueur: 180, largeur: 120 },
        tempsFabrication: "2 mois",
        tags: ["berbere", "colore", "azilal"],
        statut: "actif",
      },
      {
        artisan: fatima._id,
        categorie: categories[1]._id,
        nom: "Kilim Marrakchi",
        description:
          "Kilim tisse a plat selon une technique ancestrale, ideal pour les sols a fort passage.",
        prix: 650,
        stock: 3,
        images: [{ url: imageTapis3, publicId: "" }],
        region: "Marrakech",
        matiere: "Laine tissee",
        dimensions: { longueur: 200, largeur: 100 },
        tempsFabrication: "6 semaines",
        tags: ["kilim", "marrakech"],
        statut: "actif",
      },
      {
        artisan: fatima._id,
        categorie: categories[2]._id,
        nom: "Tapis Taznakht XIXe",
        description:
          "Piece rare aux motifs geometriques traditionnels, inspires des tatouages amazighs ancestraux.",
        prix: 2200,
        stock: 1,
        images: [{ url: imageTapis4, publicId: "" }],
        region: "Ouarzazate",
        matiere: "Laine de mouton",
        dimensions: { longueur: 250, largeur: 180 },
        tempsFabrication: "4 mois",
        tags: ["taznakht", "rare", "geometrique"],
        statut: "actif",
        enEnchere: true,
      },
      {
        artisan: mohammed._id,
        categorie: categories[3]._id,
        nom: "Tapis Boucherouite Coloré",
        description:
          "Tapis confectionne a partir de fibres recyclees, un veritable patchwork de couleurs et de textures.",
        prix: 420,
        stock: 4,
        images: [{ url: imageTapis2, publicId: "" }],
        region: "Haut Atlas",
        matiere: "Fibres recyclees",
        dimensions: { longueur: 150, largeur: 100 },
        tempsFabrication: "1 mois",
        tags: ["boucherouite", "colore", "ecologique"],
        statut: "actif",
      },
      {
        artisan: mohammed._id,
        categorie: categories[2]._id,
        nom: "Tapis Moyen Atlas Naturel",
        description:
          "Tapis epais en laine naturelle, ideal pour les regions froides. Tissage dense et chaleureux.",
        prix: 980,
        stock: 2,
        images: [{ url: imageTapis1, publicId: "" }],
        region: "Moyen Atlas",
        matiere: "Laine de mouton",
        dimensions: { longueur: 220, largeur: 160 },
        tempsFabrication: "3 mois",
        tags: ["moyen atlas", "naturel", "epais"],
        statut: "actif",
      },
    ]);

    console.log("Creation d une enchere active...");

    const dateFin = new Date();
    dateFin.setHours(dateFin.getHours() + 48);

    await Auction.create({
      produit: produits[3]._id, // le Taznakht XIXe
      artisan: fatima._id,
      prixDepart: 1500,
      prixActuel: 1500,
      incrementMin: 50,
      dateFin,
      statut: "active",
    });

    console.log("");
    console.log("========================================");
    console.log("Donnees de demonstration creees avec succes !");
    console.log("========================================");
    console.log("");
    console.log("Comptes de test (mot de passe entre parentheses) :");
    console.log("");
    console.log("ADMIN");
    console.log("  admin@tifelt.ma (admin12345)");
    console.log("");
    console.log("ARTISANS (valides)");
    console.log("  hassan@tifelt.ma (artisan123)");
    console.log("  fatima@tifelt.ma (artisan123)");
    console.log("  mohammed@tifelt.ma (artisan123)");
    console.log("");
    console.log("ARTISAN (en attente de validation)");
    console.log("  khadija@tifelt.ma (artisan123)");
    console.log("");
    console.log("CLIENTS");
    console.log("  sophie@tifelt.ma (client1234)");
    console.log("  karim@tifelt.ma (client1234)");
    console.log("");
    console.log("6 produits et 1 enchere active ont ete crees.");
    console.log("========================================");

    process.exit(0);
  } catch (error) {
    console.error("Erreur lors du seed :", error);
    process.exit(1);
  }
};

seed();
