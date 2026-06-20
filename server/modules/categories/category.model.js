import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom de la categorie est obligatoire"],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
    },
    image: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

const Category = mongoose.model("Category", categorySchema);

export default Category;
