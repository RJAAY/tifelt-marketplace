import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useAuth } from "../../context/AuthContext";
import axios from "../../api/axios";

function DashboardAdmin() {
  const { utilisateur } = useAuth();
  const navigate = useNavigate();
  const [onglet, setOnglet] = useState("apercu");
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [produits, setProduits] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    if (!utilisateur) {
      navigate("/connexion");
      return;
    }
    if (utilisateur.role !== "admin") {
      navigate("/");
      return;
    }

    const charger = async () => {
      try {
        const [resUsers, resProduits, resCommandes] = await Promise.all([
          axios.get("/auth/utilisateurs"),
          axios.get("/products?limite=50"),
          axios.get("/orders?limite=50"),
        ]);
        setUtilisateurs(resUsers.data);
        setProduits(resProduits.data.produits);
        setCommandes(resCommandes.data.commandes);
      } catch {
        setUtilisateurs([]);
        setProduits([]);
        setCommandes([]);
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, [utilisateur, navigate]);

  const validerArtisan = async (userId) => {
    try {
      await axios.put(`/auth/utilisateurs/${userId}/valider`);
      setUtilisateurs((prev) =>
        prev.map((u) =>
          u._id === userId
            ? {
                ...u,
                artisanProfil: {
                  ...u.artisanProfil,
                  statut: "valide",
                  badge: true,
                },
              }
            : u,
        ),
      );
    } catch (err) {
      alert(err.response?.data?.message || "Erreur");
    }
  };

  const artisansEnAttente = utilisateurs.filter(
    (u) => u.role === "artisan" && u.artisanProfil?.statut === "en_attente",
  );

  const totalRevenu = commandes
    .filter((c) => c.statut === "livree")
    .reduce((acc, c) => acc + c.prixTotal, 0);

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col gap-8">
          <div className="flex flex-col gap-1">
            <span className="text-sm text-encre/40">Administration</span>
            <h1 className="font-display text-3xl font-bold text-encre">
              Dashboard Admin
            </h1>
          </div>

          {/* Onglets */}
          <div className="flex gap-1 bg-sable-fonce/40 rounded-full p-1 w-fit flex-wrap">
            {[
              { id: "apercu", label: "Apercu" },
              { id: "utilisateurs", label: "Utilisateurs" },
              { id: "produits", label: "Produits" },
              { id: "commandes", label: "Commandes" },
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
                {o.id === "utilisateurs" && artisansEnAttente.length > 0 && (
                  <span className="ml-1.5 bg-terre text-sable text-xs w-4 h-4 rounded-full inline-flex items-center justify-center">
                    {artisansEnAttente.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Apercu */}
          {onglet === "apercu" && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { titre: "Utilisateurs", valeur: utilisateurs.length },
                  { titre: "Produits", valeur: produits.length },
                  { titre: "Commandes", valeur: commandes.length },
                  {
                    titre: "Revenu total",
                    valeur: `${totalRevenu.toLocaleString()} MAD`,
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

              {artisansEnAttente.length > 0 && (
                <div className="flex flex-col gap-4 p-5 rounded-2xl border border-terre/20 bg-terre/5">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">⚠️</span>
                    <span className="font-display font-semibold text-encre">
                      {artisansEnAttente.length} artisan
                      {artisansEnAttente.length > 1 ? "s" : ""} en attente de
                      validation
                    </span>
                  </div>
                  {artisansEnAttente.map((artisan) => (
                    <div
                      key={artisan._id}
                      className="flex items-center justify-between gap-4 p-4 rounded-xl bg-sable border border-sable-fonce"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium text-encre text-sm">
                          {artisan.prenom} {artisan.nom}
                        </span>
                        <span className="text-xs text-encre/50">
                          {artisan.email} — {artisan.artisanProfil?.specialite}
                        </span>
                        <span className="text-xs text-encre/40">
                          {artisan.artisanProfil?.region}
                        </span>
                      </div>
                      <button
                        onClick={() => validerArtisan(artisan._id)}
                        className="shrink-0 text-xs bg-green-500 text-white px-3 py-1.5 rounded-full hover:bg-green-600 transition-colors"
                      >
                        Valider
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Utilisateurs */}
          {onglet === "utilisateurs" && (
            <div className="flex flex-col gap-4">
              <h2 className="font-display font-bold text-encre">
                Tous les utilisateurs ({utilisateurs.length})
              </h2>
              {chargement ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-16 rounded-xl bg-sable-fonce animate-pulse"
                  ></div>
                ))
              ) : (
                <div className="flex flex-col gap-2">
                  {utilisateurs.map((u) => (
                    <div
                      key={u._id}
                      className="flex items-center justify-between gap-4 p-4 rounded-xl border border-sable-fonce bg-sable flex-wrap"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium text-encre text-sm">
                          {u.prenom} {u.nom}
                        </span>
                        <span className="text-xs text-encre/50">{u.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            u.role === "admin"
                              ? "bg-majorelle/10 text-majorelle"
                              : u.role === "artisan"
                                ? "bg-terre/10 text-terre"
                                : "bg-sable-fonce text-encre/60"
                          }`}
                        >
                          {u.role}
                        </span>
                        {u.role === "artisan" && (
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              u.artisanProfil?.statut === "valide"
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {u.artisanProfil?.statut || "en_attente"}
                          </span>
                        )}
                        {u.role === "artisan" &&
                          u.artisanProfil?.statut === "en_attente" && (
                            <button
                              onClick={() => validerArtisan(u._id)}
                              className="text-xs bg-green-500 text-white px-2.5 py-1 rounded-full hover:bg-green-600 transition-colors"
                            >
                              Valider
                            </button>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Produits */}
          {onglet === "produits" && (
            <div className="flex flex-col gap-4">
              <h2 className="font-display font-bold text-encre">
                Tous les produits ({produits.length})
              </h2>
              {chargement ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-16 rounded-xl bg-sable-fonce animate-pulse"
                  ></div>
                ))
              ) : (
                <div className="flex flex-col gap-2">
                  {produits.map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between gap-4 p-4 rounded-xl border border-sable-fonce bg-sable flex-wrap"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-sable-fonce overflow-hidden shrink-0">
                          {p.images?.[0] && (
                            <img
                              src={p.images[0].url}
                              alt={p.nom}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-encre text-sm">
                            {p.nom}
                          </span>
                          <span className="text-xs text-encre/50">
                            {p.artisan?.prenom} {p.artisan?.nom} — {p.region}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-display font-bold text-terre text-sm">
                          {p.prix} MAD
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            p.statut === "actif"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {p.statut}
                        </span>
                        <Link
                          to={`/produits/${p._id}`}
                          className="text-xs text-terre hover:underline"
                        >
                          Voir
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Commandes */}
          {onglet === "commandes" && (
            <div className="flex flex-col gap-4">
              <h2 className="font-display font-bold text-encre">
                Toutes les commandes ({commandes.length})
              </h2>
              {chargement ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-16 rounded-xl bg-sable-fonce animate-pulse"
                  ></div>
                ))
              ) : (
                <div className="flex flex-col gap-2">
                  {commandes.map((c) => (
                    <div
                      key={c._id}
                      className="flex items-center justify-between gap-4 p-4 rounded-xl border border-sable-fonce bg-sable flex-wrap"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium text-encre text-sm">
                          #{c._id.slice(-8).toUpperCase()}
                        </span>
                        <span className="text-xs text-encre/50">
                          {c.client?.prenom} {c.client?.nom} —{" "}
                          {new Date(c.createdAt).toLocaleDateString("fr-FR")}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-display font-bold text-terre text-sm">
                          {c.prixTotal.toLocaleString()} MAD
                        </span>
                        <span className="text-xs text-encre/50 bg-sable-fonce px-2 py-0.5 rounded-full">
                          {c.statut}
                        </span>
                        <Link
                          to={`/commandes/${c._id}`}
                          className="text-xs text-terre hover:underline"
                        >
                          Detail
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default DashboardAdmin;
