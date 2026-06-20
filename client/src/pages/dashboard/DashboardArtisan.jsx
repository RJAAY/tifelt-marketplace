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

function DashboardArtisan() {
  const { utilisateur } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [produits, setProduits] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [onglet, setOnglet] = useState("apercu");
  const [suppressionId, setSuppressionId] = useState(null);
  const [messageSucces, setMessageSucces] = useState(
    location.state?.succes || "",
  );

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
        const [resProduits, resCommandes] = await Promise.all([
          axios.get("/products/mes-produits"),
          axios.get("/orders/artisan"),
        ]);
        setProduits(resProduits.data);
        setCommandes(resCommandes.data);
      } catch {
        setProduits([]);
        setCommandes([]);
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, [utilisateur, navigate]);

  const supprimerProduit = async (id) => {
    if (!window.confirm("Supprimer ce produit ?")) return;
    try {
      await axios.delete(`/products/${id}`);
      setProduits((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  const mettreAJourStatut = async (commandeId, statut) => {
    try {
      await axios.put(`/orders/${commandeId}/statut`, { statut });
      setCommandes((prev) =>
        prev.map((c) => (c._id === commandeId ? { ...c, statut } : c)),
      );
    } catch (err) {
      alert(err.response?.data?.message || "Erreur");
    }
  };

  const totalVentes = commandes
    .filter((c) => c.statut === "livree")
    .reduce((acc, c) => acc + c.prixTotal, 0);

  const commandesEnAttente = commandes.filter(
    (c) => c.statut === "en_attente",
  ).length;

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-6 py-12 flex flex-col gap-8">
          {/* En-tete */}
          <div className="flex flex-col gap-1">
            <span className="text-sm text-encre/40">Espace artisan</span>
            <h1 className="font-display text-3xl font-bold text-encre">
              {utilisateur?.prenom} {utilisateur?.nom}
            </h1>
            <div className="flex items-center gap-2">
              <span className="text-sm text-encre/50">
                {utilisateur?.artisanProfil?.specialite}
              </span>
              {utilisateur?.artisanProfil?.badge && (
                <span className="text-xs bg-majorelle/10 text-majorelle px-2 py-0.5 rounded-full font-medium">
                  Verifie
                </span>
              )}
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  utilisateur?.artisanProfil?.statut === "valide"
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {utilisateur?.artisanProfil?.statut === "valide"
                  ? "Compte valide"
                  : "En attente de validation"}
              </span>
            </div>
          </div>

          {/* Onglets */}
          <div className="flex gap-1 bg-sable-fonce/40 rounded-full p-1 w-fit flex-wrap">
            {[
              { id: "apercu", label: "Apercu" },
              { id: "produits", label: "Mes produits" },
              { id: "commandes", label: "Commandes recues" },
              { id: "profil", label: "Mon profil" },
            ].map((o) => (
              <button
                key={o.id}
                onClick={() => setOnglet(o.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { titre: "Produits", valeur: produits.length },
                  { titre: "Commandes", valeur: commandes.length },
                  { titre: "En attente", valeur: commandesEnAttente },
                  {
                    titre: "Ventes totales",
                    valeur: `${totalVentes.toLocaleString()} MAD`,
                  },
                ].map(({ titre, valeur }) => (
                  <div
                    key={titre}
                    className="flex flex-col gap-1 p-5 rounded-2xl border border-sable-fonce bg-sable"
                  >
                    <span className="text-xs text-encre/40 uppercase tracking-widest">
                      {titre}
                    </span>
                    <span className="font-display text-2xl font-bold text-terre">
                      {valeur}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <button
                  onClick={() => setOnglet("produits")}
                  className="flex flex-col gap-2 p-5 rounded-2xl border border-terre/20 bg-terre/5 hover:bg-terre/10 transition-colors text-left"
                >
                  <span className="text-2xl">📦</span>
                  <span className="font-display font-semibold text-encre">
                    Gerer mes produits
                  </span>
                  <span className="text-xs text-encre/50">
                    {produits.length} produit{produits.length > 1 ? "s" : ""}{" "}
                    publie{produits.length > 1 ? "s" : ""}
                  </span>
                </button>
                <Link
                  to="/dashboard/artisan/nouvelle-enchere"
                  className="flex flex-col gap-2 p-5 rounded-2xl border border-sable-fonce hover:border-terre transition-colors"
                >
                  <span className="text-2xl">🔨</span>
                  <span className="font-display font-semibold text-encre">
                    Lancer une enchere
                  </span>
                  <span className="text-xs text-encre/50">
                    Mettre un produit aux encheres
                  </span>
                </Link>
                <button
                  onClick={() => setOnglet("commandes")}
                  className="flex flex-col gap-2 p-5 rounded-2xl border border-sable-fonce hover:border-terre transition-colors text-left"
                >
                  <span className="text-2xl">🛒</span>
                  <span className="font-display font-semibold text-encre">
                    Commandes recues
                  </span>
                  <span className="text-xs text-encre/50">
                    {commandesEnAttente} en attente de traitement
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Mes produits */}
          {onglet === "produits" && (
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-encre">
                  Mes produits ({produits.length})
                </h2>
                <Link
                  to="/dashboard/artisan/nouveau-produit"
                  className="text-sm font-medium bg-terre text-sable px-4 py-2 rounded-full hover:bg-terre/90 transition-colors"
                >
                  + Ajouter un produit
                </Link>
              </div>

              {chargement ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-32 rounded-2xl bg-sable-fonce animate-pulse"
                    ></div>
                  ))}
                </div>
              ) : produits.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-12 border border-dashed border-sable-fonce rounded-2xl">
                  <span className="text-3xl">📸</span>
                  <p className="text-sm text-encre/50">
                    Vous n avez pas encore de produits.
                  </p>
                  <Link
                    to="/dashboard/artisan/nouveau-produit"
                    className="text-sm bg-terre text-sable px-4 py-2 rounded-full hover:bg-terre/90 transition-colors"
                  >
                    Ajouter mon premier produit
                  </Link>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {produits.map((produit) => (
                    <div
                      key={produit._id}
                      className="flex gap-4 p-4 rounded-2xl border border-sable-fonce bg-sable"
                    >
                      <div className="w-16 h-16 rounded-xl bg-sable-fonce overflow-hidden shrink-0">
                        {produit.images?.[0] && (
                          <img
                            src={produit.images[0].url}
                            alt={produit.nom}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <span className="font-medium text-encre text-sm line-clamp-1">
                          {produit.nom}
                        </span>
                        <span className="text-xs text-encre/40">
                          {produit.region}
                        </span>
                        <span className="font-display font-bold text-terre text-sm">
                          {produit.prix} MAD
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              produit.statut === "actif"
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {produit.statut}
                          </span>
                          <span className="text-xs text-encre/40">
                            Stock: {produit.stock}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Link
                          to={`/produits/${produit._id}`}
                          className="text-xs text-encre/50 hover:text-terre transition-colors"
                        >
                          Voir
                        </Link>
                        <button
                          onClick={() => supprimerProduit(produit._id)}
                          className="text-xs text-red-400 hover:text-red-600 transition-colors"
                        >
                          Sup.
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Commandes recues */}
          {onglet === "commandes" && (
            <div className="flex flex-col gap-4">
              <h2 className="font-display font-bold text-encre">
                Commandes recues ({commandes.length})
              </h2>
              {chargement ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-28 rounded-2xl bg-sable-fonce animate-pulse"
                  ></div>
                ))
              ) : commandes.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-12">
                  <span className="text-3xl">📬</span>
                  <p className="text-sm text-encre/50">
                    Aucune commande recue pour l instant.
                  </p>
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
                      <div className="flex items-start justify-between flex-wrap gap-3">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-encre text-sm">
                            #{commande._id.slice(-8).toUpperCase()}
                          </span>
                          <span className="text-xs text-encre/40">
                            {commande.client?.prenom} {commande.client?.nom} —{" "}
                            {new Date(commande.createdAt).toLocaleDateString(
                              "fr-FR",
                            )}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`text-xs font-medium px-2.5 py-1 rounded-full ${config.couleur}`}
                          >
                            {config.label}
                          </span>
                          <span className="font-display font-bold text-terre text-sm">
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

                      {/* Mise a jour statut */}
                      {!["livree", "annulee"].includes(commande.statut) && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-encre/40">
                            Mettre a jour :
                          </span>
                          {[
                            "confirmee",
                            "en_preparation",
                            "expediee",
                            "livree",
                          ].map((s) => (
                            <button
                              key={s}
                              onClick={() => mettreAJourStatut(commande._id, s)}
                              className="text-xs border border-sable-fonce text-encre/60 px-2.5 py-1 rounded-full hover:border-terre hover:text-terre transition-colors"
                            >
                              {statutConfig[s]?.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Profil artisan */}
          {onglet === "profil" && (
            <div className="flex flex-col gap-6 max-w-lg">
              <h2 className="font-display font-bold text-encre">
                Mon profil artisan
              </h2>
              <div className="flex flex-col gap-0 p-6 rounded-2xl border border-sable-fonce">
                {[
                  { label: "Prenom", valeur: utilisateur?.prenom },
                  { label: "Nom", valeur: utilisateur?.nom },
                  { label: "Email", valeur: utilisateur?.email },
                  {
                    label: "Ville",
                    valeur: utilisateur?.ville || "Non renseigne",
                  },
                  {
                    label: "Region",
                    valeur:
                      utilisateur?.artisanProfil?.region || "Non renseigne",
                  },
                  {
                    label: "Specialite",
                    valeur:
                      utilisateur?.artisanProfil?.specialite || "Non renseigne",
                  },
                  {
                    label: "Experience",
                    valeur: utilisateur?.artisanProfil?.experience
                      ? `${utilisateur.artisanProfil.experience} ans`
                      : "Non renseigne",
                  },
                  {
                    label: "Biographie",
                    valeur: utilisateur?.artisanProfil?.bio || "Non renseignee",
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

export default DashboardArtisan;
