import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useAuth } from "../../context/AuthContext";
import axios from "../../api/axios";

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

function CarteStatClient({ titre, valeur, sousTitre }) {
  return (
    <div className="flex flex-col gap-1 p-5 rounded-2xl border border-sable-fonce bg-sable">
      <span className="text-xs text-encre/40 uppercase tracking-widest">
        {titre}
      </span>
      <span className="font-display text-3xl font-bold text-terre">
        {valeur}
      </span>
      {sousTitre && <span className="text-xs text-encre/50">{sousTitre}</span>}
    </div>
  );
}

function DashboardClient() {
  const { utilisateur } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [commandes, setCommandes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [onglet, setOnglet] = useState("apercu");
  const [messageSucces, setMessageSucces] = useState(
    location.state?.succes || "",
  );

  useEffect(() => {
    if (!utilisateur) {
      navigate("/connexion");
      return;
    }
    if (utilisateur.role === "artisan") {
      navigate("/dashboard/artisan");
      return;
    }
    if (utilisateur.role === "admin") {
      navigate("/dashboard/admin");
      return;
    }

    const charger = async () => {
      try {
        const { data } = await axios.get("/orders/mes-commandes");
        setCommandes(data);
      } catch {
        setCommandes([]);
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, [utilisateur, navigate]);

  const totalDepense = commandes
    .filter((c) => c.statut !== "annulee")
    .reduce((acc, c) => acc + c.prixTotal, 0);

  const commandesEnCours = commandes.filter(
    (c) => !["livree", "annulee"].includes(c.statut),
  ).length;

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-6 py-12 flex flex-col gap-8">
          {/* En-tete */}
          <div className="flex flex-col gap-1">
            <span className="text-sm text-encre/40">Bonjour,</span>
            <h1 className="font-display text-3xl font-bold text-encre">
              {utilisateur?.prenom} {utilisateur?.nom}
            </h1>
            <span className="text-sm text-encre/50">{utilisateur?.email}</span>
          </div>

          {/* Onglets */}
          <div className="flex gap-1 bg-sable-fonce/40 rounded-full p-1 w-fit">
            {[
              { id: "apercu", label: "Apercu" },
              { id: "commandes", label: "Mes commandes" },
              { id: "profil", label: "Mon profil" },
            ].map((o) => (
              <button
                key={o.id}
                onClick={() => setOnglet(o.id)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  onglet === o.id
                    ? "bg-sable text-encre shadow-sm"
                    : "text-encre/50 hover:text-encre"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>

          {/* Message succes apres modification profil */}
          {messageSucces && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl flex items-center justify-between">
              <span>{messageSucces}</span>
              <button
                onClick={() => setMessageSucces("")}
                className="text-green-500 hover:text-green-700 ml-4"
              >
                ×
              </button>
            </div>
          )}

          {/* Apercu */}
          {onglet === "apercu" && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-3 gap-4">
                <CarteStatClient
                  titre="Commandes"
                  valeur={commandes.length}
                  sousTitre="au total"
                />
                <CarteStatClient
                  titre="En cours"
                  valeur={commandesEnCours}
                  sousTitre="en attente ou expediees"
                />
                <CarteStatClient
                  titre="Total depense"
                  valeur={`${totalDepense.toLocaleString()} MAD`}
                  sousTitre="toutes commandes"
                />
              </div>

              {/* Dernieres commandes */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-encre">
                    Dernieres commandes
                  </h2>
                  <button
                    onClick={() => setOnglet("commandes")}
                    className="text-xs text-terre hover:underline"
                  >
                    Voir tout
                  </button>
                </div>
                {chargement ? (
                  <div className="h-24 rounded-2xl bg-sable-fonce animate-pulse"></div>
                ) : commandes.length === 0 ? (
                  <div className="flex flex-col items-center gap-3 py-10 border border-dashed border-sable-fonce rounded-2xl">
                    <span className="text-3xl">📦</span>
                    <p className="text-sm text-encre/50">
                      Aucune commande pour l instant
                    </p>
                    <Link
                      to="/catalogue"
                      className="text-sm text-terre hover:underline"
                    >
                      Explorer le catalogue
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {commandes.slice(0, 3).map((commande) => {
                      const config = statutConfig[commande.statut] || {
                        label: commande.statut,
                        couleur: "bg-gray-100 text-gray-600",
                      };
                      return (
                        <Link
                          key={commande._id}
                          to={`/commandes/${commande._id}`}
                          className="flex items-center justify-between p-4 rounded-2xl border border-sable-fonce hover:border-terre transition-colors"
                        >
                          <div className="flex flex-col gap-0.5">
                            <span className="text-sm font-medium text-encre">
                              #{commande._id.slice(-8).toUpperCase()}
                            </span>
                            <span className="text-xs text-encre/40">
                              {new Date(commande.createdAt).toLocaleDateString(
                                "fr-FR",
                              )}
                            </span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span
                              className={`text-xs font-medium px-2.5 py-1 rounded-full ${config.couleur}`}
                            >
                              {config.label}
                            </span>
                            <span className="font-display font-bold text-terre text-sm">
                              {commande.prixTotal.toLocaleString()} MAD
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Raccourcis */}
              <div className="grid grid-cols-2 gap-4">
                <Link
                  to="/catalogue"
                  className="flex flex-col gap-2 p-5 rounded-2xl border border-sable-fonce hover:border-terre transition-colors"
                >
                  <span className="text-2xl">🛍️</span>
                  <span className="font-display font-semibold text-encre text-sm">
                    Explorer le catalogue
                  </span>
                  <span className="text-xs text-encre/50">
                    Decouvrir de nouveaux tapis
                  </span>
                </Link>
                <Link
                  to="/panier"
                  className="flex flex-col gap-2 p-5 rounded-2xl border border-sable-fonce hover:border-terre transition-colors"
                >
                  <span className="text-2xl">🛒</span>
                  <span className="font-display font-semibold text-encre text-sm">
                    Mon panier
                  </span>
                  <span className="text-xs text-encre/50">
                    Voir les articles en attente
                  </span>
                </Link>
              </div>
            </div>
          )}

          {/* Mes commandes */}
          {onglet === "commandes" && (
            <div className="flex flex-col gap-4">
              <h2 className="font-display font-bold text-encre">
                Toutes mes commandes
              </h2>
              {chargement ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-24 rounded-2xl bg-sable-fonce animate-pulse"
                  ></div>
                ))
              ) : commandes.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-10">
                  <span className="text-3xl">📦</span>
                  <p className="text-sm text-encre/50">Aucune commande</p>
                </div>
              ) : (
                commandes.map((commande) => {
                  const config = statutConfig[commande.statut] || {
                    label: commande.statut,
                    couleur: "bg-gray-100 text-gray-600",
                  };
                  return (
                    <div
                      key={commande._id}
                      className="flex flex-col gap-4 p-5 rounded-2xl border border-sable-fonce"
                    >
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-encre text-sm">
                            #{commande._id.slice(-8).toUpperCase()}
                          </span>
                          <span className="text-xs text-encre/40">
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
                        <div className="flex items-center gap-3">
                          <span
                            className={`text-xs font-medium px-2.5 py-1 rounded-full ${config.couleur}`}
                          >
                            {config.label}
                          </span>
                          <span className="font-display font-bold text-terre">
                            {commande.prixTotal.toLocaleString()} MAD
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {commande.items.map((item, i) => (
                          <span
                            key={i}
                            className="text-xs text-encre/60 bg-sable-fonce px-2 py-1 rounded-full"
                          >
                            {item.nom} x{item.quantite}
                          </span>
                        ))}
                      </div>
                      <Link
                        to={`/commandes/${commande._id}`}
                        className="self-end text-xs text-terre border border-terre/30 px-3 py-1.5 rounded-full hover:bg-terre hover:text-sable transition-colors"
                      >
                        Voir le detail
                      </Link>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Profil */}
          {onglet === "profil" && (
            <div className="flex flex-col gap-6 max-w-lg">
              <h2 className="font-display font-bold text-encre">Mon profil</h2>
              <div className="flex flex-col gap-4 p-6 rounded-2xl border border-sable-fonce">
                {[
                  { label: "Prenom", valeur: utilisateur?.prenom },
                  { label: "Nom", valeur: utilisateur?.nom },
                  { label: "Email", valeur: utilisateur?.email },
                  {
                    label: "Ville",
                    valeur: utilisateur?.ville || "Non renseigne",
                  },
                  {
                    label: "Telephone",
                    valeur: utilisateur?.telephone || "Non renseigne",
                  },
                ].map(({ label, valeur }) => (
                  <div
                    key={label}
                    className="flex flex-col gap-0.5 py-3 border-b border-sable-fonce last:border-0"
                  >
                    <span className="text-xs text-encre/40 uppercase tracking-wider">
                      {label}
                    </span>
                    <span className="text-sm text-encre font-medium">
                      {valeur}
                    </span>
                  </div>
                ))}
              </div>
              <Link
                to="/profil/modifier"
                className="self-start bg-terre text-sable font-medium px-5 py-2.5 rounded-full hover:bg-terre/90 transition-colors text-sm"
              >
                Modifier mon profil
              </Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default DashboardClient;
