import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const regions = [
  "Toutes les regions",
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
];

const trisOptions = [
  { valeur: "", label: "Plus recents" },
  { valeur: "prix_asc", label: "Prix croissant" },
  { valeur: "prix_desc", label: "Prix decroissant" },
  { valeur: "note", label: "Mieux notes" },
];

function CarteProductCatalogue({ produit }) {
  return (
    <div className="flex flex-col rounded-2xl overflow-hidden border border-sable-fonce bg-sable hover:shadow-md transition-shadow group">
      <div className="h-48 bg-sable-fonce flex items-center justify-center overflow-hidden">
        {produit.images && produit.images.length > 0 ? (
          <img
            src={produit.images[0].url}
            alt={produit.nom}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <span className="text-encre/20 text-sm">Pas d image</span>
        )}
      </div>
      <div className="flex flex-col gap-3 p-5">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-encre/40 uppercase tracking-wider">
            {produit.region || "Maroc"}
          </span>
          <h3 className="font-display font-semibold text-encre group-hover:text-terre transition-colors line-clamp-1">
            {produit.nom}
          </h3>
          <span className="text-xs text-encre/50">{produit.matiere}</span>
        </div>
        {produit.noteMoyenne > 0 && (
          <div className="flex items-center gap-1">
            <span className="text-terre text-xs">
              {"★".repeat(Math.floor(produit.noteMoyenne))}
            </span>
            <span className="text-xs text-encre/40">
              ({produit.nombreAvis} avis)
            </span>
          </div>
        )}
        <div className="flex items-center justify-between mt-1">
          <span className="font-display font-bold text-encre text-lg">
            {produit.prix} MAD
          </span>
          <Link
            to={`/produits/${produit._id}`}
            className="text-xs font-medium text-terre border border-terre/30 px-3 py-1.5 rounded-full hover:bg-terre hover:text-sable transition-colors"
          >
            Voir le produit
          </Link>
        </div>
      </div>
    </div>
  );
}

function Squelette() {
  return (
    <div className="flex flex-col rounded-2xl overflow-hidden border border-sable-fonce bg-sable animate-pulse">
      <div className="h-48 bg-sable-fonce"></div>
      <div className="flex flex-col gap-3 p-5">
        <div className="h-3 bg-sable-fonce rounded w-1/3"></div>
        <div className="h-4 bg-sable-fonce rounded w-2/3"></div>
        <div className="h-3 bg-sable-fonce rounded w-1/4"></div>
        <div className="flex justify-between mt-2">
          <div className="h-6 bg-sable-fonce rounded w-24"></div>
          <div className="h-6 bg-sable-fonce rounded w-20"></div>
        </div>
      </div>
    </div>
  );
}

function CataloguePage() {
  const [produits, setProduits] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [filtres, setFiltres] = useState({
    recherche: "",
    region: "",
    prixMin: "",
    prixMax: "",
    tri: "",
    enEnchere: false,
  });

  const [rechercheSaisie, setRechercheSaisie] = useState("");

  const chargerProduits = async () => {
    try {
      setChargement(true);
      setErreur("");

      const params = new URLSearchParams();
      params.append("page", page);
      params.append("limite", 12);
      if (filtres.recherche) params.append("recherche", filtres.recherche);
      if (filtres.region) params.append("region", filtres.region);
      if (filtres.prixMin) params.append("prixMin", filtres.prixMin);
      if (filtres.prixMax) params.append("prixMax", filtres.prixMax);
      if (filtres.tri) params.append("tri", filtres.tri);
      if (filtres.enEnchere) params.append("enEnchere", "true");

      const { data } = await axios.get(`/products?${params.toString()}`);
      setProduits(data.produits);
      setPages(data.pages);
      setTotal(data.total);
    } catch (err) {
      setErreur("Impossible de charger les produits.");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerProduits();
  }, [page, filtres]);

  const handleRecherche = (e) => {
    e.preventDefault();
    setFiltres((prev) => ({ ...prev, recherche: rechercheSaisie }));
    setPage(1);
  };

  const handleFiltre = (champ, valeur) => {
    setFiltres((prev) => ({ ...prev, [champ]: valeur }));
    setPage(1);
  };

  const reinitialiserFiltres = () => {
    setFiltres({
      recherche: "",
      region: "",
      prixMin: "",
      prixMax: "",
      tri: "",
      enEnchere: false,
    });
    setRechercheSaisie("");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* En-tete catalogue */}
        <div className="bg-sable-fonce/30 border-b border-sable-fonce py-10 px-6">
          <div className="max-w-6xl mx-auto flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h1 className="font-display text-3xl font-bold text-encre">
                Catalogue
              </h1>
              <p className="text-encre/50 text-sm">
                {total > 0 ? `${total} tapis disponibles` : "Chargement..."}
              </p>
            </div>

            {/* Barre de recherche */}
            <form onSubmit={handleRecherche} className="flex gap-3 max-w-xl">
              <input
                type="text"
                placeholder="Rechercher un tapis, une region, une matiere..."
                value={rechercheSaisie}
                onChange={(e) => setRechercheSaisie(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-full border border-sable-fonce bg-sable text-encre text-sm placeholder:text-encre/30 focus:outline-none focus:border-terre transition-colors"
              />
              <button
                type="submit"
                className="bg-terre text-sable px-5 py-2.5 rounded-full text-sm font-medium hover:bg-terre/90 transition-colors"
              >
                Rechercher
              </button>
            </form>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col lg:flex-row gap-10">
          {/* Panneau filtres - sidebar */}
          <aside className="w-full lg:w-64 shrink-0 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <span className="font-display font-semibold text-encre">
                Filtres
              </span>
              <button
                onClick={reinitialiserFiltres}
                className="text-xs text-terre hover:underline"
              >
                Reinitialiser
              </button>
            </div>

            {/* Filtre region */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-encre/40 uppercase tracking-widest">
                Region
              </span>
              <select
                value={filtres.region}
                onChange={(e) =>
                  handleFiltre(
                    "region",
                    e.target.value === "Toutes les regions"
                      ? ""
                      : e.target.value,
                  )
                }
                className="w-full px-3 py-2.5 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre transition-colors cursor-pointer"
              >
                {regions.map((r) => (
                  <option key={r} value={r === "Toutes les regions" ? "" : r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {/* Filtre prix */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-encre/40 uppercase tracking-widest">
                Prix (MAD)
              </span>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  placeholder="Min"
                  value={filtres.prixMin}
                  onChange={(e) => handleFiltre("prixMin", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre transition-colors"
                />
                <span className="text-encre/30 text-sm">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filtres.prixMax}
                  onChange={(e) => handleFiltre("prixMax", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre transition-colors"
                />
              </div>
            </div>

            {/* Filtre encheres */}
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={filtres.enEnchere}
                onChange={(e) => handleFiltre("enEnchere", e.target.checked)}
                className="w-4 h-4 accent-terre"
              />
              <span className="text-sm text-encre/70">
                En enchere uniquement
              </span>
            </label>

            {/* Tri */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-encre/40 uppercase tracking-widest">
                Trier par
              </span>
              <div className="flex flex-col gap-2">
                {trisOptions.map((option) => (
                  <label
                    key={option.valeur}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="tri"
                      value={option.valeur}
                      checked={filtres.tri === option.valeur}
                      onChange={() => handleFiltre("tri", option.valeur)}
                      className="accent-terre"
                    />
                    <span className="text-sm text-encre/70">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Grille produits */}
          <div className="flex-1 flex flex-col gap-8">
            {erreur && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                {erreur}
              </div>
            )}

            {chargement ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Squelette key={i} />
                ))}
              </div>
            ) : produits.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <span className="text-4xl">🔍</span>
                <p className="text-encre/50 text-center">
                  Aucun produit ne correspond a vos criteres.
                </p>
                <button
                  onClick={reinitialiserFiltres}
                  className="text-sm text-terre hover:underline"
                >
                  Reinitialiser les filtres
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {produits.map((produit) => (
                  <CarteProductCatalogue key={produit._id} produit={produit} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-full border border-sable-fonce text-sm text-encre hover:border-terre hover:text-terre transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Precedent
                </button>
                {Array.from({ length: pages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`w-9 h-9 rounded-full text-sm font-medium transition-colors ${
                      page === i + 1
                        ? "bg-terre text-sable"
                        : "border border-sable-fonce text-encre hover:border-terre hover:text-terre"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, pages))}
                  disabled={page === pages}
                  className="px-4 py-2 rounded-full border border-sable-fonce text-sm text-encre hover:border-terre hover:text-terre transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Suivant
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default CataloguePage;
