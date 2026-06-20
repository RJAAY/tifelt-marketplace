import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import axios from "../api/axios";

const statutConfig = {
  en_attente: { label: "En attente", couleur: "bg-yellow-100 text-yellow-700" },
  confirmee: { label: "Confirmee", couleur: "bg-blue-100 text-blue-700" },
  en_preparation: {
    label: "En preparation",
    couleur: "bg-purple-100 text-purple-700",
  },
  expediee: { label: "Expediee", couleur: "bg-orange-100 text-orange-700" },
  livree: { label: "Livree", couleur: "bg-green-100 text-green-700" },
  annulee: { label: "Annulee", couleur: "bg-red-100 text-red-700" },
};

function MesCommandesPage() {
  const [commandes, setCommandes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    const charger = async () => {
      try {
        const { data } = await axios.get("/orders/mes-commandes");
        setCommandes(data);
      } catch {
        setErreur("Impossible de charger vos commandes.");
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, []);

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="flex items-center justify-between mb-10">
            <h1 className="font-display text-3xl font-bold text-encre">
              Mes commandes
            </h1>
            <Link
              to="/catalogue"
              className="text-sm text-terre hover:underline"
            >
              Continuer mes achats
            </Link>
          </div>

          {chargement && (
            <div className="flex flex-col gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-32 rounded-2xl bg-sable-fonce animate-pulse"
                ></div>
              ))}
            </div>
          )}

          {erreur && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
              {erreur}
            </div>
          )}

          {!chargement && commandes.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <span className="text-5xl">📦</span>
              <p className="text-encre/50 text-center">
                Vous n avez pas encore de commandes.
              </p>
              <Link
                to="/catalogue"
                className="bg-terre text-sable font-medium px-6 py-3 rounded-full text-sm hover:bg-terre/90 transition-colors"
              >
                Explorer le catalogue
              </Link>
            </div>
          )}

          {!chargement && commandes.length > 0 && (
            <div className="flex flex-col gap-4">
              {commandes.map((commande) => {
                const config = statutConfig[commande.statut] || {
                  label: commande.statut,
                  couleur: "bg-gray-100 text-gray-600",
                };
                return (
                  <div
                    key={commande._id}
                    className="flex flex-col gap-4 p-6 rounded-2xl border border-sable-fonce bg-sable"
                  >
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-encre/40 uppercase tracking-wider">
                          Commande #{commande._id.slice(-8).toUpperCase()}
                        </span>
                        <span className="text-sm text-encre/60">
                          {new Date(commande.createdAt).toLocaleDateString(
                            "fr-FR",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            },
                          )}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-medium px-3 py-1 rounded-full ${config.couleur}`}
                      >
                        {config.label}
                      </span>
                    </div>

                    {/* Articles */}
                    <div className="flex gap-3 flex-wrap">
                      {commande.items.map((item, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-lg bg-sable-fonce overflow-hidden shrink-0">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.nom}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-encre line-clamp-1">
                              {item.nom}
                            </span>
                            <span className="text-xs text-encre/40">
                              x{item.quantite} — {item.prix} MAD
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-sable-fonce">
                      <span className="font-display font-bold text-terre">
                        {commande.prixTotal.toLocaleString()} MAD
                      </span>
                      <Link
                        to={`/commandes/${commande._id}`}
                        className="text-sm text-terre border border-terre/30 px-4 py-1.5 rounded-full hover:bg-terre hover:text-sable transition-colors"
                      >
                        Voir le detail
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default MesCommandesPage;
