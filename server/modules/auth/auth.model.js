import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    prenom: {
      type: String,
      required: [true, "Le prenom est obligatoire"],
      trim: true,
    },
    nom: {
      type: String,
      required: [true, "Le nom est obligatoire"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    motDePasse: {
      type: String,
      required: [true, "Le mot de passe est obligatoire"],
      minlength: [8, "Le mot de passe doit contenir au moins 8 caracteres"],
    },
    role: {
      type: String,
      enum: ["client", "artisan", "admin"],
      default: "client",
    },
    ville: {
      type: String,
      trim: true,
    },
    telephone: {
      type: String,
      trim: true,
    },
    artisanProfil: {
      region: { type: String },
      specialite: { type: String },
      experience: { type: Number },
      bio: { type: String, maxlength: 300 },
      statut: {
        type: String,
        enum: ["en_attente", "valide", "suspendu"],
        default: "en_attente",
      },
      noteMoyenne: { type: Number, default: 0 },
      nombreAvis: { type: Number, default: 0 },
      badge: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("motDePasse")) return;
  const salt = await bcrypt.genSalt(10);
  this.motDePasse = await bcrypt.hash(this.motDePasse, salt);
});

userSchema.methods.comparerMotDePasse = async function (motDePasseSaisi) {
  return await bcrypt.compare(motDePasseSaisi, this.motDePasse);
};

const User = mongoose.model("User", userSchema);

export default User;
