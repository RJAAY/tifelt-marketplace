import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L artisan est obligatoire"],
    },
    categorie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    nom: {
      type: String,
      required: [true, "Le nom du produit est obligatoire"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "La description est obligatoire"],
    },
    prix: {
      type: Number,
      required: [true, "Le prix est obligatoire"],
      min: [0, "Le prix ne peut pas etre negatif"],
    },
    stock: {
      type: Number,
      required: [true, "Le stock est obligatoire"],
      min: [0, "Le stock ne peut pas etre negatif"],
      default: 1,
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String }, // ID Cloudinary pour supprimer l image
      },
    ],
    region: {
      type: String,
      trim: true,
    },
    matiere: {
      type: String,
      trim: true,
    },
    dimensions: {
      longueur: { type: Number },
      largeur: { type: Number },
    },
    tempsFabrication: {
      type: String,
    },
    tags: [{ type: String }],
    statut: {
      type: String,
      enum: ["actif", "inactif", "vendu"],
      default: "actif",
    },
    noteMoyenne: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    nombreAvis: {
      type: Number,
      default: 0,
    },
    enEnchere: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// Recherche gérée via regex dans le controller (voir getProduits)

const Product = mongoose.model("Product", productSchema);

export default Product;
