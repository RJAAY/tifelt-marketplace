import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useAuth } from "../../context/AuthContext";
import axios from "../../api/axios";

function NouvelleEncherePage() {
  const { utilisateur } = useAuth();
  const navigate = useNavigate();

  const [produits, setProduits] = useState([]);
  const [chargementProduits, setChargementProduits] = useState(true);

  const [form, setForm] = useState({
    produitId: "",
    prixDepart: "",
    incrementMin: "50",
    dureeHeures: "24",
  });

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

    const charger = async () => {
      try {
        const { data } = await axios.get("/products/mes-produits");
        // On ne montre que les produits pas deja en enchere
        setProduits(data.filter((p) => !p.enEnchere));
      } catch {
        setProduits([]);
      } finally {
        setChargementProduits(false);
      }
    };
    charger();
  }, [utilisateur, navigate]);

  const handleChange = (champ) => (e) => {
    setForm((prev) => ({ ...prev, [champ]: e.target.value }));
    setErreur("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.produitId) {
      setErreur("Veuillez selectionner un produit.");
      return;
    }

    try {
      setChargement(true);
      setErreur("");
      const { data } = await axios.post("/auctions", form);
      navigate(`/encheres/${data._id}`);
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setChargement(false);
    }
  };

  const produitSelectionne = produits.find((p) => p._id === form.produitId);

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-2xl mx-auto px-6 py-12">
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
              Lancer une enchere
            </h1>
            <p className="text-encre/50 text-sm">
              Mettez l un de vos produits aux encheres pour creer de l urgence
              et maximiser sa valeur.
            </p>
          </div>

          {chargementProduits ? (
            <div className="h-40 rounded-2xl bg-sable-fonce animate-pulse"></div>
          ) : produits.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-12 border border-dashed border-sable-fonce rounded-2xl">
              <span className="text-3xl">📦</span>
              <p className="text-sm text-encre/50 text-center">
                Vous n avez pas de produit disponible pour une enchere.
                <br />
                Creez d abord un produit, ou tous vos produits sont deja en
                enchere.
              </p>
              <Link
                to="/dashboard/artisan/nouveau-produit"
                className="text-sm bg-terre text-sable px-4 py-2 rounded-full hover:bg-terre/90 transition-colors"
              >
                Creer un produit
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {/* Selection produit */}
              <div className="flex flex-col gap-4 p-6 rounded-2xl border border-sable-fonce">
                <span className="font-display font-semibold text-encre">
                  Choisir un produit
                </span>
                <div className="grid sm:grid-cols-2 gap-3">
                  {produits.map((produit) => (
                    <label
                      key={produit._id}
                      className={`flex gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                        form.produitId === produit._id
                          ? "border-terre bg-terre/5"
                          : "border-sable-fonce hover:border-terre/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="produitId"
                        value={produit._id}
                        checked={form.produitId === produit._id}
                        onChange={handleChange("produitId")}
                        className="sr-only"
                      />
                      <div className="w-14 h-14 rounded-lg bg-sable-fonce overflow-hidden shrink-0">
                        {produit.images?.[0] && (
                          <img
                            src={produit.images[0].url}
                            alt={produit.nom}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="text-sm font-medium text-encre line-clamp-1">
                          {produit.nom}
                        </span>
                        <span className="text-xs text-encre/40">
                          {produit.prix} MAD
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Parametres enchere */}
              <div className="flex flex-col gap-5 p-6 rounded-2xl border border-sable-fonce">
                <span className="font-display font-semibold text-encre">
                  Parametres de l enchere
                </span>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-encre">
                    Prix de depart (MAD) <span className="text-terre">*</span>
                  </label>
                  <input
                    type="number"
                    value={form.prixDepart}
                    onChange={handleChange("prixDepart")}
                    required
                    placeholder={
                      produitSelectionne
                        ? `Ex: ${Math.round(produitSelectionne.prix * 0.7)}`
                        : "Ex: 800"
                    }
                    className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm placeholder:text-encre/30 focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
                  />
                  <span className="text-xs text-encre/40">
                    Conseil : un prix de depart attractif (60-70% du prix
                    normal) attire plus d encherisseurs.
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-encre">
                    Increment minimum (MAD)
                  </label>
                  <input
                    type="number"
                    value={form.incrementMin}
                    onChange={handleChange("incrementMin")}
                    className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
                  />
                  <span className="text-xs text-encre/40">
                    Montant minimum entre deux offres successives.
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-encre">
                    Duree de l enchere
                  </label>
                  <select
                    value={form.dureeHeures}
                    onChange={handleChange("dureeHeures")}
                    className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors cursor-pointer"
                  >
                    <option value="6">6 heures</option>
                    <option value="12">12 heures</option>
                    <option value="24">24 heures</option>
                    <option value="48">48 heures</option>
                    <option value="72">72 heures (3 jours)</option>
                    <option value="168">7 jours</option>
                  </select>
                </div>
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
                  {chargement ? "Lancement..." : "Lancer l enchere"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default NouvelleEncherePage;
