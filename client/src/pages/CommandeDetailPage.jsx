import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import axios from "../api/axios";

const statutConfig = {
  en_attente: {
    label: "En attente",
    couleur: "bg-yellow-100 text-yellow-700",
    etape: 1,
  },
  confirmee: {
    label: "Confirmee",
    couleur: "bg-blue-100 text-blue-700",
    etape: 2,
  },
  en_preparation: {
    label: "En preparation",
    couleur: "bg-purple-100 text-purple-700",
    etape: 3,
  },
  expediee: {
    label: "Expediee",
    couleur: "bg-orange-100 text-orange-700",
    etape: 4,
  },
  livree: { label: "Livree", couleur: "bg-green-100 text-green-700", etape: 5 },
  annulee: { label: "Annulee", couleur: "bg-red-100 text-red-700", etape: 0 },
};

const etapes = [
  { etape: 1, label: "Commande passee" },
  { etape: 2, label: "Confirmee" },
  { etape: 3, label: "En preparation" },
  { etape: 4, label: "Expediee" },
  { etape: 5, label: "Livree" },
];

function CommandeDetailPage() {
  const { id } = useParams();
  const [commande, setCommande] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    const charger = async () => {
      try {
        const { data } = await axios.get(`/orders/${id}`);
        setCommande(data);
      } catch {
        setErreur("Commande introuvable.");
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, [id]);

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

  if (erreur || !commande) {
    return (
      <div className="min-h-screen bg-sable flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <p className="text-encre/50">{erreur}</p>
          <Link to="/commandes" className="text-terre hover:underline text-sm">
            Mes commandes
          </Link>
        </div>
      </div>
    );
  }

  const config = statutConfig[commande.statut] || {
    label: commande.statut,
    couleur: "bg-gray-100 text-gray-600",
    etape: 0,
  };
  const etapeActuelle = config.etape;

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-12 flex flex-col gap-8">
          {/* En-tete */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-2xl font-bold text-encre">
                Commande #{commande._id.slice(-8).toUpperCase()}
              </h1>
              <span
                className={`text-xs font-medium px-3 py-1 rounded-full ${config.couleur}`}
              >
                {config.label}
              </span>
            </div>
            <p className="text-sm text-encre/50">
              Passee le{" "}
              {new Date(commande.createdAt).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>

          {/* Message de confirmation si commande vient d etre passee */}
          {commande.statut === "en_attente" && (
            <div className="flex items-start gap-4 p-5 rounded-2xl bg-green-50 border border-green-200">
              <span className="text-2xl">✅</span>
              <div className="flex flex-col gap-1">
                <span className="font-display font-semibold text-green-800">
                  Commande confirmee !
                </span>
                <p className="text-sm text-green-700">
                  Votre commande a bien ete enregistree. L artisan va prendre en
                  charge votre commande sous peu.
                </p>
              </div>
            </div>
          )}

          {/* Barre de progression */}
          {commande.statut !== "annulee" && (
            <div className="p-6 rounded-2xl border border-sable-fonce bg-sable">
              <h2 className="font-display font-semibold text-encre mb-6">
                Suivi de commande
              </h2>
              <div className="flex items-center justify-between relative">
                {/* Ligne de fond */}
                <div className="absolute left-0 right-0 top-4 h-0.5 bg-sable-fonce z-0"></div>
                {/* Ligne de progression */}
                <div
                  className="absolute left-0 top-4 h-0.5 bg-terre transition-all duration-500 z-0"
                  style={{
                    width: `${((etapeActuelle - 1) / (etapes.length - 1)) * 100}%`,
                  }}
                ></div>
                {etapes.map(({ etape, label }) => (
                  <div
                    key={etape}
                    className="flex flex-col items-center gap-2 z-10"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                        etape <= etapeActuelle
                          ? "bg-terre text-sable"
                          : "bg-sable border-2 border-sable-fonce text-encre/30"
                      }`}
                    >
                      {etape <= etapeActuelle ? "✓" : etape}
                    </div>
                    <span
                      className={`text-xs text-center max-w-16 leading-tight ${
                        etape <= etapeActuelle
                          ? "text-terre font-medium"
                          : "text-encre/40"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            {/* Articles */}
            <div className="flex flex-col gap-4 p-6 rounded-2xl border border-sable-fonce bg-sable">
              <h2 className="font-display font-semibold text-encre">
                Articles commandes
              </h2>
              <div className="flex flex-col gap-4">
                {commande.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-sable-fonce overflow-hidden shrink-0">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.nom}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-encre line-clamp-1">
                        {item.nom}
                      </p>
                      <p className="text-xs text-encre/40">
                        Quantite : {item.quantite}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-encre shrink-0">
                      {(item.prix * item.quantite).toLocaleString()} MAD
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-2 pt-4 border-t border-sable-fonce">
                <div className="flex justify-between text-sm">
                  <span className="text-encre/60">Sous-total</span>
                  <span className="text-encre">
                    {(
                      commande.prixTotal - commande.fraisLivraison
                    ).toLocaleString()}{" "}
                    MAD
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-encre/60">Livraison</span>
                  <span className="text-encre">
                    {commande.fraisLivraison === 0
                      ? "Gratuite"
                      : `${commande.fraisLivraison} MAD`}
                  </span>
                </div>
                <div className="flex justify-between font-bold">
                  <span className="text-encre">Total</span>
                  <span className="text-terre">
                    {commande.prixTotal.toLocaleString()} MAD
                  </span>
                </div>
              </div>
            </div>

            {/* Adresse livraison */}
            <div className="flex flex-col gap-4 p-6 rounded-2xl border border-sable-fonce bg-sable">
              <h2 className="font-display font-semibold text-encre">
                Adresse de livraison
              </h2>
              {commande.adresseLivraison && (
                <div className="flex flex-col gap-1 text-sm text-encre/70">
                  <span className="font-medium text-encre">
                    {commande.adresseLivraison.nom}
                  </span>
                  <span>{commande.adresseLivraison.adresse}</span>
                  <span>
                    {commande.adresseLivraison.codePostal}{" "}
                    {commande.adresseLivraison.ville}
                  </span>
                  <span>{commande.adresseLivraison.pays}</span>
                  {commande.adresseLivraison.telephone && (
                    <span className="mt-1">
                      {commande.adresseLivraison.telephone}
                    </span>
                  )}
                </div>
              )}

              {/* Historique statuts */}
              {commande.historique && commande.historique.length > 0 && (
                <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-sable-fonce">
                  <span className="text-xs font-semibold text-encre/40 uppercase tracking-widest">
                    Historique
                  </span>
                  {[...commande.historique].reverse().map((h, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-terre mt-1.5 shrink-0"></div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-medium text-encre">
                          {statutConfig[h.statut]?.label || h.statut}
                        </span>
                        {h.commentaire && (
                          <span className="text-xs text-encre/50">
                            {h.commentaire}
                          </span>
                        )}
                        <span className="text-xs text-encre/30">
                          {new Date(h.date).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 flex-wrap">
            <Link
              to="/commandes"
              className="text-sm font-medium border border-encre/20 text-encre px-5 py-2.5 rounded-full hover:border-terre hover:text-terre transition-colors"
            >
              Toutes mes commandes
            </Link>
            <Link
              to="/catalogue"
              className="text-sm font-medium bg-terre text-sable px-5 py-2.5 rounded-full hover:bg-terre/90 transition-colors"
            >
              Continuer mes achats
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default CommandeDetailPage;
