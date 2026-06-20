import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import axios from "../api/axios";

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

  const heures = Math.floor(secondesRestantes / 3600);
  const minutes = Math.floor((secondesRestantes % 3600) / 60);
  const secondes = secondesRestantes % 60;
  const pad = (n) => String(n).padStart(2, "0");

  let affichage;
  if (heures >= 24) {
    affichage = `${Math.floor(heures / 24)}j ${heures % 24}h`;
  } else {
    affichage = `${pad(heures)}:${pad(minutes)}:${pad(secondes)}`;
  }

  return {
    affichage,
    urgent: secondesRestantes < 1800 && secondesRestantes > 0,
    termine: secondesRestantes <= 0,
  };
}

function CarteEnchere({ enchere }) {
  const { affichage, urgent, termine } = useCompteARebours(enchere.dateFin);

  return (
    <Link
      to={`/encheres/${enchere._id}`}
      className="flex flex-col rounded-2xl overflow-hidden border border-sable-fonce bg-sable hover:shadow-md transition-shadow group"
    >
      <div className="h-44 bg-sable-fonce relative overflow-hidden">
        {enchere.produit?.images?.[0] ? (
          <img
            src={enchere.produit.images[0].url}
            alt={enchere.produit.nom}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-encre/20 text-sm">Pas d image</span>
          </div>
        )}

        <div
          className={`absolute top-3 right-3 px-3 py-1.5 rounded-full text-xs font-bold font-display ${
            termine
              ? "bg-encre/60 text-sable"
              : urgent
                ? "bg-red-500 text-white"
                : "bg-encre/80 text-sable"
          }`}
        >
          {termine ? "Terminee" : affichage}
        </div>

        <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full text-xs font-medium bg-sable text-encre/70">
          {enchere.nombreOffres} offre{enchere.nombreOffres > 1 ? "s" : ""}
        </div>
      </div>

      <div className="flex flex-col gap-3 p-5">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-encre/40 uppercase tracking-wider">
            {enchere.produit?.region || "Maroc"}
          </span>
          <h3 className="font-display font-semibold text-encre group-hover:text-terre transition-colors line-clamp-1">
            {enchere.produit?.nom}
          </h3>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-encre/40">Prix actuel</span>
            <span className="font-display font-bold text-terre text-lg">
              {enchere.prixActuel.toLocaleString()} MAD
            </span>
          </div>
          {enchere.meilleurOffrant && (
            <div className="flex flex-col gap-0.5 items-end">
              <span className="text-xs text-encre/40">Meilleur offrant</span>
              <span className="text-xs font-medium text-encre">
                {enchere.meilleurOffrant.prenom}{" "}
                {enchere.meilleurOffrant.nom?.[0]}.
              </span>
            </div>
          )}
        </div>

        <span
          className={`text-sm font-medium text-center px-4 py-2.5 rounded-full transition-colors ${
            termine
              ? "bg-sable-fonce text-encre/40"
              : urgent
                ? "bg-terre text-sable"
                : "border border-encre/20 text-encre group-hover:border-terre group-hover:text-terre"
          }`}
        >
          {termine ? "Voir les resultats" : "Encherir maintenant"}
        </span>
      </div>
    </Link>
  );
}

function EncheresPage() {
  const [encheres, setEncheres] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [filtre, setFiltre] = useState("active");

  useEffect(() => {
    const charger = async () => {
      try {
        setChargement(true);
        const { data } = await axios.get(`/auctions?statut=${filtre}`);
        setEncheres(data);
      } catch {
        setEncheres([]);
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, [filtre]);

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="bg-sable-fonce/30 border-b border-sable-fonce py-10 px-6">
          <div className="max-w-6xl mx-auto flex flex-col gap-4">
            <span className="text-sm font-medium text-terre uppercase tracking-widest">
              En direct
            </span>
            <h1 className="font-display text-3xl font-bold text-encre">
              Encheres
            </h1>
            <p className="text-encre/50 text-sm">
              Des pieces rares mises aux encheres par nos artisans. Faites une
              offre avant la fin du compte a rebours.
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col gap-8">
          {/* Filtres */}
          <div className="flex gap-1 bg-sable-fonce/40 rounded-full p-1 w-fit">
            {[
              { id: "active", label: "En cours" },
              { id: "terminee", label: "Terminees" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFiltre(f.id)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  filtre === f.id
                    ? "bg-sable text-encre shadow-sm"
                    : "text-encre/50 hover:text-encre"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {chargement ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 rounded-2xl bg-sable-fonce animate-pulse"
                ></div>
              ))}
            </div>
          ) : encheres.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-20">
              <span className="text-4xl">🔨</span>
              <p className="text-encre/50">
                Aucune enchere {filtre === "active" ? "en cours" : "terminee"}{" "}
                pour le moment.
              </p>
              <Link
                to="/catalogue"
                className="text-sm text-terre hover:underline"
              >
                Explorer le catalogue
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {encheres.map((enchere) => (
                <CarteEnchere key={enchere._id} enchere={enchere} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default EncheresPage;
