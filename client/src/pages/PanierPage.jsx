import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { usePanier } from "../context/PanierContext";
import { useAuth } from "../context/AuthContext";

function PanierPage() {
  const {
    items,
    retirerDuPanier,
    modifierQuantite,
    totalPrix,
    fraisLivraison,
    totalAvecLivraison,
  } = usePanier();
  const { estConnecte } = useAuth();
  const navigate = useNavigate();

  const handleCommander = () => {
    if (!estConnecte) {
      navigate("/connexion");
      return;
    }
    navigate("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-sable flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6">
          <span className="text-6xl">🛒</span>
          <div className="flex flex-col gap-2 items-center">
            <h1 className="font-display text-2xl font-bold text-encre">
              Votre panier est vide
            </h1>
            <p className="text-encre/50 text-sm text-center">
              Decouvrez nos tapis et ajoutez vos pieces preferees.
            </p>
          </div>
          <Link
            to="/catalogue"
            className="bg-terre text-sable font-medium px-6 py-3 rounded-full hover:bg-terre/90 transition-colors text-sm"
          >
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
            Mon panier ({items.length} article{items.length > 1 ? "s" : ""})
          </h1>

          <div className="grid lg:grid-cols-3 gap-10">
            {/* Liste des articles */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="flex gap-4 p-4 rounded-2xl border border-sable-fonce bg-sable"
                >
                  {/* Image */}
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-sable-fonce shrink-0">
                    {item.images && item.images.length > 0 ? (
                      <img
                        src={item.images[0].url}
                        alt={item.nom}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full"></div>
                    )}
                  </div>

                  {/* Infos */}
                  <div className="flex-1 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-encre/40">
                          {item.region}
                        </span>
                        <h3 className="font-display font-semibold text-encre text-sm">
                          {item.nom}
                        </h3>
                      </div>
                      <button
                        onClick={() => retirerDuPanier(item._id)}
                        className="text-encre/30 hover:text-red-400 transition-colors text-lg shrink-0"
                      >
                        ×
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-auto">
                      {/* Quantite */}
                      <div className="flex items-center border border-sable-fonce rounded-full overflow-hidden">
                        <button
                          onClick={() =>
                            modifierQuantite(item._id, item.quantite - 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-encre hover:text-terre transition-colors"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-medium text-encre">
                          {item.quantite}
                        </span>
                        <button
                          onClick={() =>
                            modifierQuantite(item._id, item.quantite + 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-encre hover:text-terre transition-colors"
                        >
                          +
                        </button>
                      </div>

                      <span className="font-display font-bold text-terre">
                        {(item.prix * item.quantite).toLocaleString()} MAD
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recapitulatif */}
            <div className="flex flex-col gap-4">
              <div className="p-6 rounded-2xl border border-sable-fonce bg-sable flex flex-col gap-4 sticky top-24">
                <h2 className="font-display font-bold text-encre">
                  Recapitulatif
                </h2>

                <div className="flex flex-col gap-3 py-4 border-t border-b border-sable-fonce">
                  <div className="flex justify-between text-sm">
                    <span className="text-encre/60">Sous-total</span>
                    <span className="text-encre font-medium">
                      {totalPrix.toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-encre/60">Livraison</span>
                    <span className="text-encre font-medium">
                      {fraisLivraison === 0
                        ? "Gratuite"
                        : `${fraisLivraison} MAD`}
                    </span>
                  </div>
                  {fraisLivraison > 0 && (
                    <p className="text-xs text-encre/40">
                      Livraison gratuite a partir de 2000 MAD
                    </p>
                  )}
                </div>

                <div className="flex justify-between">
                  <span className="font-display font-bold text-encre">
                    Total
                  </span>
                  <span className="font-display font-bold text-terre text-xl">
                    {totalAvecLivraison.toLocaleString()} MAD
                  </span>
                </div>

                <button
                  onClick={handleCommander}
                  className="w-full bg-terre text-sable font-medium py-3.5 rounded-full hover:bg-terre/90 transition-colors font-display text-sm mt-2"
                >
                  Passer la commande
                </button>

                <Link
                  to="/catalogue"
                  className="text-center text-sm text-encre/50 hover:text-terre transition-colors"
                >
                  Continuer mes achats
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default PanierPage;
