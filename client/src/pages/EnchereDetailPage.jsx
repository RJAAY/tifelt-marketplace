import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import axios from "../api/axios";
import { useSocket } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";

function useCompteARebours(dateFin) {
  const [secondesRestantes, setSecondesRestantes] = useState(0);

  useEffect(() => {
    const calculer = () => {
      const diff = Math.floor((new Date(dateFin) - new Date()) / 1000);
      setSecondesRestantes(Math.max(0, diff));
    };
    calculer();
    const interval = setInterval(calculer, 1000);
    return () => clearInterval(interval);
  }, [dateFin]);

  const jours = Math.floor(secondesRestantes / 86400);
  const heures = Math.floor((secondesRestantes % 86400) / 3600);
  const minutes = Math.floor((secondesRestantes % 3600) / 60);
  const secondes = secondesRestantes % 60;

  return {
    jours,
    heures,
    minutes,
    secondes,
    urgent: secondesRestantes < 1800 && secondesRestantes > 0,
    termine: secondesRestantes <= 0,
  };
}

function EnchereDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();
  const { utilisateur, estConnecte } = useAuth();

  const [enchere, setEnchere] = useState(null);
  const [offres, setOffres] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [montantOffre, setMontantOffre] = useState("");
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [nouvelleOffreAnim, setNouvelleOffreAnim] = useState(false);
  const [enchereTerminee, setEnchereTerminee] = useState(false);

  const compteARebours = useCompteARebours(enchere?.dateFin || new Date());

  // Chargement initial des donnees
  useEffect(() => {
    const charger = async () => {
      try {
        const { data } = await axios.get(`/auctions/${id}`);
        setEnchere(data.enchere);
        setOffres(data.offres);
        setMontantOffre(
          String(data.enchere.prixActuel + data.enchere.incrementMin),
        );
      } catch {
        setErreur("Enchere introuvable.");
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, [id]);

  // Connexion Socket.io - rejoindre la room de cette enchere
  useEffect(() => {
    if (!socket || !id) return;

    socket.emit("rejoindre_enchere", id);

    const handleNouvelleOffre = (data) => {
      if (data.enchereId !== id) return;

      setEnchere((prev) =>
        prev
          ? {
              ...prev,
              prixActuel: data.prixActuel,
              meilleurOffrant: data.meilleurOffrant,
              nombreOffres: data.nombreOffres,
            }
          : prev,
      );

      setOffres((prev) => [data.offre, ...prev]);
      setMontantOffre(String(data.prixActuel + (enchere?.incrementMin || 50)));

      // Petite animation visuelle pour signaler la mise a jour
      setNouvelleOffreAnim(true);
      setTimeout(() => setNouvelleOffreAnim(false), 1000);
    };

    const handleEnchereTerminee = (data) => {
      if (data.enchereId !== id) return;
      setEnchereTerminee(true);
      setEnchere((prev) =>
        prev
          ? { ...prev, statut: "terminee", prixActuel: data.prixFinal }
          : prev,
      );
    };

    socket.on("nouvelle_offre", handleNouvelleOffre);
    socket.on("enchere_terminee", handleEnchereTerminee);

    return () => {
      socket.emit("quitter_enchere", id);
      socket.off("nouvelle_offre", handleNouvelleOffre);
      socket.off("enchere_terminee", handleEnchereTerminee);
    };
  }, [socket, id, enchere?.incrementMin]);

  const handleOffre = async (e) => {
    e.preventDefault();

    if (!estConnecte) {
      navigate("/connexion");
      return;
    }

    try {
      setEnvoiEnCours(true);
      setErreur("");
      await axios.post(`/auctions/${id}/offres`, {
        montant: Number(montantOffre),
      });
      // La mise a jour de l UI se fera via Socket.io automatiquement
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setEnvoiEnCours(false);
    }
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

  if (erreur && !enchere) {
    return (
      <div className="min-h-screen bg-sable flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <p className="text-encre/50">{erreur}</p>
          <Link to="/encheres" className="text-terre hover:underline text-sm">
            Retour aux encheres
          </Link>
        </div>
      </div>
    );
  }

  const estArtisanProprietaire = utilisateur?._id === enchere?.artisan?._id;
  const estTerminee =
    enchereTerminee || enchere?.statut === "terminee" || compteARebours.termine;

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-6 py-12">
          <div className="flex items-center gap-2 text-sm text-encre/40 mb-8">
            <Link to="/" className="hover:text-terre transition-colors">
              Accueil
            </Link>
            <span>/</span>
            <Link to="/encheres" className="hover:text-terre transition-colors">
              Encheres
            </Link>
            <span>/</span>
            <span className="text-encre/70 line-clamp-1">
              {enchere?.produit?.nom}
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Image produit */}
            <div className="flex flex-col gap-4">
              <div className="aspect-square rounded-2xl overflow-hidden bg-sable-fonce">
                {enchere?.produit?.images?.[0] ? (
                  <img
                    src={enchere.produit.images[0].url}
                    alt={enchere.produit.nom}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-encre/20">Pas d image</span>
                  </div>
                )}
              </div>

              {enchere?.produit && (
                <div className="grid grid-cols-2 gap-4 p-5 rounded-2xl border border-sable-fonce">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-encre/40 uppercase tracking-wider">
                      Region
                    </span>
                    <span className="text-sm font-medium text-encre">
                      {enchere.produit.region}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-encre/40 uppercase tracking-wider">
                      Matiere
                    </span>
                    <span className="text-sm font-medium text-encre">
                      {enchere.produit.matiere}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Infos enchere */}
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <span className="text-xs text-encre/40 uppercase tracking-widest">
                  Enchere
                </span>
                <h1 className="font-display text-3xl font-bold text-encre">
                  {enchere?.produit?.nom}
                </h1>
              </div>

              {/* Statut termine */}
              {estTerminee && (
                <div className="flex items-start gap-3 p-5 rounded-2xl bg-encre/5 border border-encre/10">
                  <span className="text-2xl">🏁</span>
                  <div className="flex flex-col gap-1">
                    <span className="font-display font-semibold text-encre">
                      Enchere terminee
                    </span>
                    {enchere?.meilleurOffrant ? (
                      <p className="text-sm text-encre/60">
                        Remportee par {enchere.meilleurOffrant.prenom}{" "}
                        {enchere.meilleurOffrant.nom?.[0]}. pour{" "}
                        {enchere.prixActuel.toLocaleString()} MAD
                      </p>
                    ) : (
                      <p className="text-sm text-encre/60">
                        Aucune offre n a ete placee.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Compte a rebours */}
              {!estTerminee && (
                <div className="flex gap-3">
                  {[
                    { valeur: compteARebours.jours, label: "Jours" },
                    { valeur: compteARebours.heures, label: "Heures" },
                    { valeur: compteARebours.minutes, label: "Min" },
                    { valeur: compteARebours.secondes, label: "Sec" },
                  ]
                    .filter((u, i) => i > 0 || u.valeur > 0)
                    .map((unite) => (
                      <div
                        key={unite.label}
                        className={`flex flex-col items-center gap-1 px-4 py-3 rounded-xl flex-1 transition-colors ${
                          compteARebours.urgent
                            ? "bg-red-500 text-white"
                            : "bg-encre text-sable"
                        }`}
                      >
                        <span className="font-display text-2xl font-bold">
                          {String(unite.valeur).padStart(2, "0")}
                        </span>
                        <span className="text-xs opacity-70">
                          {unite.label}
                        </span>
                      </div>
                    ))}
                </div>
              )}

              {/* Prix actuel */}
              <div
                className={`flex items-center justify-between p-5 rounded-2xl border transition-colors ${
                  nouvelleOffreAnim
                    ? "border-terre bg-terre/5"
                    : "border-sable-fonce"
                }`}
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-encre/40">Prix actuel</span>
                  <span className="font-display text-3xl font-bold text-terre">
                    {enchere?.prixActuel.toLocaleString()} MAD
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 items-end">
                  <span className="text-xs text-encre/40">
                    {enchere?.nombreOffres} offre
                    {enchere?.nombreOffres > 1 ? "s" : ""}
                  </span>
                  {enchere?.meilleurOffrant && (
                    <span className="text-sm font-medium text-encre">
                      {enchere.meilleurOffrant.prenom}{" "}
                      {enchere.meilleurOffrant.nom?.[0]}.
                    </span>
                  )}
                </div>
              </div>

              {/* Formulaire offre */}
              {!estTerminee && !estArtisanProprietaire && (
                <form onSubmit={handleOffre} className="flex flex-col gap-3">
                  <label className="text-sm font-medium text-encre">
                    Votre offre (minimum{" "}
                    {(
                      enchere?.prixActuel + enchere?.incrementMin
                    ).toLocaleString()}{" "}
                    MAD)
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="number"
                      value={montantOffre}
                      onChange={(e) => setMontantOffre(e.target.value)}
                      min={enchere?.prixActuel + enchere?.incrementMin}
                      className="flex-1 px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={envoiEnCours}
                      className="bg-terre text-sable font-medium px-6 py-3 rounded-xl hover:bg-terre/90 transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {envoiEnCours ? "..." : "Encherir"}
                    </button>
                  </div>
                  {erreur && (
                    <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                      {erreur}
                    </div>
                  )}
                </form>
              )}

              {estArtisanProprietaire && !estTerminee && (
                <p className="text-sm text-encre/40 text-center">
                  Vous etes le proprietaire de cette enchere.
                </p>
              )}

              {/* Historique offres */}
              <div className="flex flex-col gap-3">
                <span className="font-display font-semibold text-encre text-sm">
                  Historique des offres
                </span>
                <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
                  {offres.length === 0 ? (
                    <p className="text-sm text-encre/40">
                      Aucune offre pour le moment. Soyez le premier !
                    </p>
                  ) : (
                    offres.map((offre, i) => (
                      <div
                        key={offre._id || i}
                        className="flex items-center justify-between p-3 rounded-xl bg-sable-fonce/30"
                      >
                        <span className="text-sm text-encre/70">
                          {offre.client?.prenom} {offre.client?.nom?.[0]}.
                        </span>
                        <span className="text-sm font-medium text-terre">
                          {offre.montant.toLocaleString()} MAD
                        </span>
                      </div>
                    ))
                  )}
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

export default EnchereDetailPage;
