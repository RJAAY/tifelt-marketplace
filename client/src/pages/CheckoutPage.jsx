import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { usePanier } from "../context/PanierContext";
import { useAuth } from "../context/AuthContext";
import axios from "../api/axios";

function CheckoutPage() {
  const navigate = useNavigate();
  const { items, totalPrix, fraisLivraison, totalAvecLivraison, viderPanier } =
    usePanier();
  const { utilisateur } = useAuth();

  const [form, setForm] = useState({
    nom: utilisateur ? `${utilisateur.prenom} ${utilisateur.nom}` : "",
    adresse: "",
    ville: utilisateur?.ville || "",
    codePostal: "",
    pays: "Maroc",
    telephone: utilisateur?.telephone || "",
  });

  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  const handleChange = (champ) => (e) => {
    setForm((prev) => ({ ...prev, [champ]: e.target.value }));
    setErreur("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (items.length === 0) {
      setErreur("Votre panier est vide.");
      return;
    }

    try {
      setChargement(true);

      const { data } = await axios.post("/orders", {
        items: items.map((item) => ({
          produit: item._id,
          quantite: item.quantite,
        })),
        adresseLivraison: form,
      });

      viderPanier();
      navigate(`/commandes/${data._id}`);
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setChargement(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-sable flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <p className="text-encre/50">Votre panier est vide.</p>
          <Link to="/catalogue" className="text-terre hover:underline text-sm">
            Explorer le catalogue
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <h1 className="font-display text-3xl font-bold text-encre mb-10">
            Finaliser la commande
          </h1>

          <div className="grid lg:grid-cols-3 gap-10">
            {/* Formulaire adresse */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-2 flex flex-col gap-6"
            >
              <div className="flex flex-col gap-4 p-6 rounded-2xl border border-sable-fonce">
                <h2 className="font-display font-bold text-encre">
                  Adresse de livraison
                </h2>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-encre">
                    Nom complet <span className="text-terre">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.nom}
                    onChange={handleChange("nom")}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-encre">
                    Adresse <span className="text-terre">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.adresse}
                    onChange={handleChange("adresse")}
                    required
                    placeholder="Numero et nom de rue"
                    className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-encre">
                      Ville <span className="text-terre">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.ville}
                      onChange={handleChange("ville")}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-encre">
                      Code postal
                    </label>
                    <input
                      type="text"
                      value={form.codePostal}
                      onChange={handleChange("codePostal")}
                      className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-encre">
                      Pays <span className="text-terre">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.pays}
                      onChange={handleChange("pays")}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-encre">
                      Telephone
                    </label>
                    <input
                      type="tel"
                      value={form.telephone}
                      onChange={handleChange("telephone")}
                      placeholder="+212 6XX XXX XXX"
                      className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Methode paiement - simulee */}
              <div className="flex flex-col gap-4 p-6 rounded-2xl border border-sable-fonce">
                <h2 className="font-display font-bold text-encre">Paiement</h2>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-sable-fonce/40 border border-sable-fonce">
                  <span className="text-2xl">💳</span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-encre">
                      Paiement a la livraison
                    </span>
                    <span className="text-xs text-encre/50">
                      Payez en especes a la reception de votre commande
                    </span>
                  </div>
                </div>
              </div>

              {erreur && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                  {erreur}
                </div>
              )}

              <button
                type="submit"
                disabled={chargement}
                className="w-full bg-terre text-sable font-medium py-4 rounded-full hover:bg-terre/90 transition-colors font-display disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {chargement
                  ? "Traitement en cours..."
                  : `Confirmer la commande (${totalAvecLivraison.toLocaleString()} MAD)`}
              </button>
            </form>

            {/* Recapitulatif commande */}
            <div className="flex flex-col gap-4">
              <div className="p-6 rounded-2xl border border-sable-fonce bg-sable flex flex-col gap-4 sticky top-24">
                <h2 className="font-display font-bold text-encre">
                  Votre commande
                </h2>
                <div className="flex flex-col gap-3">
                  {items.map((item) => (
                    <div key={item._id} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-sable-fonce shrink-0">
                        {item.images?.[0] && (
                          <img
                            src={item.images[0].url}
                            alt={item.nom}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-encre font-medium line-clamp-1">
                          {item.nom}
                        </p>
                        <p className="text-xs text-encre/40">
                          x{item.quantite}
                        </p>
                      </div>
                      <span className="text-sm font-medium text-encre shrink-0">
                        {(item.prix * item.quantite).toLocaleString()} MAD
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-2 pt-4 border-t border-sable-fonce">
                  <div className="flex justify-between text-sm">
                    <span className="text-encre/60">Sous-total</span>
                    <span className="text-encre">
                      {totalPrix.toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-encre/60">Livraison</span>
                    <span className="text-encre">
                      {fraisLivraison === 0
                        ? "Gratuite"
                        : `${fraisLivraison} MAD`}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold mt-1">
                    <span className="text-encre">Total</span>
                    <span className="text-terre">
                      {totalAvecLivraison.toLocaleString()} MAD
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default CheckoutPage;
