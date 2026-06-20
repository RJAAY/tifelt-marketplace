import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useAuth } from "../../context/AuthContext";
import axios from "../../api/axios";

const regionsMaroc = [
  "Tanger-Tetouan-Al Hoceima",
  "Oriental",
  "Fes-Meknes",
  "Rabat-Sale-Kenitra",
  "Beni Mellal-Khenifra",
  "Casablanca-Settat",
  "Marrakech-Safi",
  "Draa-Tafilalet",
  "Souss-Massa",
  "Guelmim-Oued Noun",
  "Laayoune-Sakia El Hamra",
  "Dakhla-Oued Ed-Dahab",
];

const matieres = [
  "Laine naturelle",
  "Laine et coton",
  "Laine de mouton",
  "Fibres recyclees",
  "Laine et soie",
  "Coton",
  "Jute",
  "Autre",
];

function ChampTexte({
  label,
  id,
  type,
  placeholder,
  value,
  onChange,
  required,
  note,
}) {
  const inputType = type || "text";
  const isRequired = required !== false;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-encre">
        {label} {isRequired && <span className="text-terre">*</span>}
      </label>
      <input
        id={id}
        type={inputType}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={isRequired}
        className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm placeholder:text-encre/30 focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
      />
      {note && <span className="text-xs text-encre/40">{note}</span>}
    </div>
  );
}

function ChampSelect({ label, id, options, value, onChange, required }) {
  const isRequired = required !== false;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-encre">
        {label} {isRequired && <span className="text-terre">*</span>}
      </label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        required={isRequired}
        className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors cursor-pointer"
      >
        <option value="">Selectionner...</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

function NouveauProduitPage() {
  const { utilisateur } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nom: "",
    description: "",
    prix: "",
    stock: "1",
    region: "",
    matiere: "",
    longueur: "",
    largeur: "",
    tempsFabrication: "",
    tags: "",
  });

  const [images, setImages] = useState([]); // objets { fichier, preview, base64 }
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    if (!utilisateur) {
      navigate("/connexion");
      return;
    }
    if (utilisateur.role !== "artisan") {
      navigate("/dashboard");
      return;
    }
  }, [utilisateur, navigate]);

  const handleChange = (champ) => (e) => {
    setForm((prev) => ({ ...prev, [champ]: e.target.value }));
    setErreur("");
  };

  // Convertir les fichiers images en base64
  const handleImages = (e) => {
    const fichiers = Array.from(e.target.files);

    if (images.length + fichiers.length > 5) {
      setErreur("Maximum 5 images par produit.");
      return;
    }

    fichiers.forEach((fichier) => {
      if (fichier.size > 5 * 1024 * 1024) {
        setErreur("Chaque image doit faire moins de 5MB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImages((prev) => [
          ...prev,
          {
            preview: reader.result,
            base64: reader.result, // deja en data:image/...;base64,...
          },
        ]);
      };
      reader.readAsDataURL(fichier);
    });
  };

  const supprimerImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (images.length === 0) {
      setErreur("Ajoutez au moins une image.");
      return;
    }

    try {
      setChargement(true);
      setErreur("");

      await axios.post("/products", {
        ...form,
        prix: Number(form.prix),
        stock: Number(form.stock),
        images: images.map((img) => img.base64),
      });

      navigate("/dashboard/artisan");
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-3xl mx-auto px-6 py-12">
          {/* En-tete */}
          <div className="flex items-center gap-4 mb-10">
            <Link
              to="/dashboard/artisan"
              className="text-encre/40 hover:text-terre transition-colors text-sm"
            >
              ← Retour au dashboard
            </Link>
          </div>

          <div className="flex flex-col gap-2 mb-8">
            <h1 className="font-display text-3xl font-bold text-encre">
              Nouveau produit
            </h1>
            <p className="text-encre/50 text-sm">
              Ajoutez un tapis a votre boutique. Les champs marques * sont
              obligatoires.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-8">
            {/* Section images */}
            <div className="flex flex-col gap-4 p-6 rounded-2xl border border-sable-fonce">
              <div className="flex flex-col gap-1">
                <span className="font-display font-semibold text-encre">
                  Photos du produit <span className="text-terre">*</span>
                </span>
                <span className="text-xs text-encre/40">
                  Ajoutez jusqu a 5 photos. La premiere sera l image principale.
                  Max 5MB par photo.
                </span>
              </div>

              {/* Grille des images */}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {images.map((img, i) => (
                  <div
                    key={i}
                    className="relative aspect-square rounded-xl overflow-hidden bg-sable-fonce group"
                  >
                    <img
                      src={img.preview}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => supprimerImage(i)}
                      className="absolute inset-0 bg-encre/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-sable text-xl"
                    >
                      ×
                    </button>
                    {i === 0 && (
                      <span className="absolute bottom-1 left-1 text-xs bg-terre text-sable px-1.5 py-0.5 rounded-md">
                        Principale
                      </span>
                    )}
                  </div>
                ))}

                {/* Bouton ajouter image */}
                {images.length < 5 && (
                  <label className="aspect-square rounded-xl border-2 border-dashed border-sable-fonce hover:border-terre transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 bg-sable">
                    <span className="text-2xl text-encre/30">+</span>
                    <span className="text-xs text-encre/30">Ajouter</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImages}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Informations principales */}
            <div className="flex flex-col gap-5 p-6 rounded-2xl border border-sable-fonce">
              <span className="font-display font-semibold text-encre">
                Informations principales
              </span>

              <ChampTexte
                label="Nom du produit"
                id="nom"
                placeholder="Ex: Tapis Beni Ourain Blanc"
                value={form.nom}
                onChange={handleChange("nom")}
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="description"
                  className="text-sm font-medium text-encre"
                >
                  Description <span className="text-terre">*</span>
                </label>
                <textarea
                  id="description"
                  value={form.description}
                  onChange={handleChange("description")}
                  required
                  rows={4}
                  placeholder="Decrivez votre tapis : histoire, technique de fabrication, particularites..."
                  className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm placeholder:text-encre/30 focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <ChampTexte
                  label="Prix (MAD)"
                  id="prix"
                  type="number"
                  placeholder="Ex: 1200"
                  value={form.prix}
                  onChange={handleChange("prix")}
                />
                <ChampTexte
                  label="Stock disponible"
                  id="stock"
                  type="number"
                  placeholder="Ex: 1"
                  value={form.stock}
                  onChange={handleChange("stock")}
                  note="Generalement 1 pour un tapis unique"
                />
              </div>
            </div>

            {/* Details techniques */}
            <div className="flex flex-col gap-5 p-6 rounded-2xl border border-sable-fonce">
              <span className="font-display font-semibold text-encre">
                Details techniques
              </span>

              <div className="grid grid-cols-2 gap-4">
                <ChampSelect
                  label="Region"
                  id="region"
                  options={regionsMaroc}
                  value={form.region}
                  onChange={handleChange("region")}
                />
                <ChampSelect
                  label="Matiere"
                  id="matiere"
                  options={matieres}
                  value={form.matiere}
                  onChange={handleChange("matiere")}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <ChampTexte
                  label="Longueur (cm)"
                  id="longueur"
                  type="number"
                  placeholder="Ex: 200"
                  value={form.longueur}
                  onChange={handleChange("longueur")}
                  required={false}
                />
                <ChampTexte
                  label="Largeur (cm)"
                  id="largeur"
                  type="number"
                  placeholder="Ex: 150"
                  value={form.largeur}
                  onChange={handleChange("largeur")}
                  required={false}
                />
              </div>

              <ChampTexte
                label="Temps de fabrication"
                id="tempsFabrication"
                placeholder="Ex: 3 mois"
                value={form.tempsFabrication}
                onChange={handleChange("tempsFabrication")}
                required={false}
              />

              <ChampTexte
                label="Tags"
                id="tags"
                placeholder="Ex: berbere, laine, blanc, geometrique"
                value={form.tags}
                onChange={handleChange("tags")}
                required={false}
                note="Separez les tags par des virgules"
              />
            </div>

            {erreur && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                {erreur}
              </div>
            )}

            <div className="flex gap-4">
              <Link
                to="/dashboard/artisan"
                className="flex-1 text-center border border-encre/20 text-encre font-medium py-3.5 rounded-full hover:border-terre hover:text-terre transition-colors text-sm"
              >
                Annuler
              </Link>
              <button
                type="submit"
                disabled={chargement}
                className="flex-1 bg-terre text-sable font-medium py-3.5 rounded-full hover:bg-terre/90 transition-colors font-display text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {chargement ? "Publication en cours..." : "Publier le produit"}
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default NouveauProduitPage;
