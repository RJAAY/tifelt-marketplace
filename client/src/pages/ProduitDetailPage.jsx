import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { usePanier } from "../context/PanierContext";
import { useAuth } from "../context/AuthContext";
import SectionAvis from "../components/produit/SectionAvis";

function ProduitDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { ajouterAuPanier } = usePanier();
  const { estConnecte, utilisateur } = useAuth();

  const [produit, setProduit] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [imageActive, setImageActive] = useState(0);
  const [quantite, setQuantite] = useState(1);
  const [ajoute, setAjoute] = useState(false);

  useEffect(() => {
    const chargerProduit = async () => {
      try {
        setChargement(true);
        const { data } = await axios.get(`/products/${id}`);
        setProduit(data);
      } catch {
        setErreur("Produit introuvable.");
      } finally {
        setChargement(false);
      }
    };
    chargerProduit();
  }, [id]);

  const peutAcheter = !estConnecte || utilisateur?.role === "client";

  const handleAjouterAuPanier = () => {
    if (!estConnecte) {
      navigate("/connexion");
      return;
    }
    ajouterAuPanier(produit, quantite);
    setAjoute(true);
    setTimeout(() => setAjoute(false), 2000);
  };

  if (chargement) {
    return (
      <div className="min-h-screen bg-sable flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <span className="font-display text-encre/40">Chargement...</span>
        </div>
      </div>
    );
  }

  if (erreur || !produit) {
    return (
      <div className="min-h-screen bg-sable flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <span className="text-4xl">😕</span>
          <p className="text-encre/50">{erreur || "Produit introuvable."}</p>
          <Link to="/catalogue" className="text-terre hover:underline text-sm">
            Retour au catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="flex items-center gap-2 text-sm text-encre/40 mb-8">
            <Link to="/" className="hover:text-terre transition-colors">
              Accueil
            </Link>
            <span>/</span>
            <Link
              to="/catalogue"
              className="hover:text-terre transition-colors"
            >
              Catalogue
            </Link>
            <span>/</span>
            <span className="text-encre/70 line-clamp-1">{produit.nom}</span>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Galerie images */}
            <div className="flex flex-col gap-4">
              <div className="aspect-square rounded-2xl overflow-hidden bg-sable-fonce">
                {produit.images && produit.images.length > 0 ? (
                  <img
                    src={produit.images[imageActive].url}
                    alt={produit.nom}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-encre/20">Pas d image</span>
                  </div>
                )}
              </div>
              {produit.images && produit.images.length > 1 && (
                <div className="flex gap-3">
                  {produit.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setImageActive(i)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors ${imageActive === i ? "border-terre" : "border-transparent"}`}
                    >
                      <img
                        src={img.url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Infos produit */}
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <span className="text-xs text-encre/40 uppercase tracking-widest">
                  {produit.region}
                </span>
                <h1 className="font-display text-3xl font-bold text-encre">
                  {produit.nom}
                </h1>
                {produit.noteMoyenne > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-terre">
                      {"★".repeat(Math.floor(produit.noteMoyenne))}
                    </span>
                    <span className="text-sm text-encre/40">
                      {produit.noteMoyenne} ({produit.nombreAvis} avis)
                    </span>
                  </div>
                )}
              </div>

              <span className="font-display text-4xl font-bold text-terre">
                {produit.prix} MAD
              </span>

              <p className="text-encre/70 leading-relaxed text-sm">
                {produit.description}
              </p>

              <div className="grid grid-cols-2 gap-4 py-5 border-t border-b border-sable-fonce">
                {produit.matiere && (
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-encre/40 uppercase tracking-wider">
                      Matiere
                    </span>
                    <span className="text-sm text-encre font-medium">
                      {produit.matiere}
                    </span>
                  </div>
                )}
                {produit.dimensions?.longueur && (
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-encre/40 uppercase tracking-wider">
                      Dimensions
                    </span>
                    <span className="text-sm text-encre font-medium">
                      {produit.dimensions.longueur} x{" "}
                      {produit.dimensions.largeur} cm
                    </span>
                  </div>
                )}
                {produit.tempsFabrication && (
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-encre/40 uppercase tracking-wider">
                      Fabrication
                    </span>
                    <span className="text-sm text-encre font-medium">
                      {produit.tempsFabrication}
                    </span>
                  </div>
                )}
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-encre/40 uppercase tracking-wider">
                    Disponibilite
                  </span>
                  <span
                    className={`text-sm font-medium ${produit.stock > 0 ? "text-green-600" : "text-red-500"}`}
                  >
                    {produit.stock > 0
                      ? `En stock (${produit.stock})`
                      : "Rupture de stock"}
                  </span>
                </div>
              </div>

              {/* Quantite + bouton - uniquement pour clients */}
              {produit.stock > 0 && peutAcheter && (
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-sable-fonce rounded-full overflow-hidden">
                    <button
                      onClick={() => setQuantite((q) => Math.max(1, q - 1))}
                      className="w-10 h-10 flex items-center justify-center text-encre hover:text-terre transition-colors text-lg"
                    >
                      -
                    </button>
                    <span className="w-10 text-center text-sm font-medium text-encre">
                      {quantite}
                    </span>
                    <button
                      onClick={() =>
                        setQuantite((q) => Math.min(produit.stock, q + 1))
                      }
                      className="w-10 h-10 flex items-center justify-center text-encre hover:text-terre transition-colors text-lg"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={handleAjouterAuPanier}
                    className={`flex-1 font-medium py-3 rounded-full transition-colors font-display text-sm ${
                      ajoute
                        ? "bg-green-500 text-white"
                        : "bg-terre text-sable hover:bg-terre/90"
                    }`}
                  >
                    {ajoute ? "Ajoute au panier ✓" : "Ajouter au panier"}
                  </button>
                </div>
              )}

              {!peutAcheter && (
                <p className="text-sm text-encre/40 italic">
                  Les achats sont reserves aux comptes clients.
                </p>
              )}

              {produit.stock === 0 && (
                <div className="w-full bg-sable-fonce text-encre/40 font-medium py-3 rounded-full text-center text-sm">
                  Indisponible
                </div>
              )}

              {/* Carte artisan */}
              {produit.artisan && (
                <Link
                  to={`/artisans/${produit.artisan._id}`}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-sable-fonce/40 border border-sable-fonce hover:border-terre transition-colors"
                >
                  <div className="w-12 h-12 rounded-full bg-terre flex items-center justify-center text-sable font-display font-bold shrink-0">
                    {produit.artisan.prenom?.[0]}
                    {produit.artisan.nom?.[0]}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-encre/40">Cree par</span>
                    <span className="font-medium text-encre text-sm">
                      {produit.artisan.prenom} {produit.artisan.nom}
                    </span>
                    {produit.artisan.artisanProfil?.specialite && (
                      <span className="text-xs text-terre">
                        {produit.artisan.artisanProfil.specialite}
                      </span>
                    )}
                  </div>
                </Link>
              )}

              {produit.tags && produit.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {produit.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs text-encre/50 bg-sable-fonce px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section avis */}
          <div className="mt-16 pt-10 border-t border-sable-fonce max-w-2xl">
            <SectionAvis produitId={produit._id} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default ProduitDetailPage;
