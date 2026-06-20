import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const encheres = [
  {
    id: 1,
    nom: "Tapis Beni Ourain Ancien",
    region: "Moyen Atlas",
    prixDepart: 800,
    prixActuel: 1450,
    offres: 8,
    couleur: "#E8E0D0",
    minutesRestantes: 47,
  },
  {
    id: 2,
    nom: "Kilim Tribal Rare",
    region: "Haut Atlas",
    prixDepart: 500,
    prixActuel: 920,
    offres: 5,
    couleur: "#B5441E",
    minutesRestantes: 123,
  },
  {
    id: 3,
    nom: "Tapis Taznakht XIXe",
    region: "Ouarzazate",
    prixDepart: 1500,
    prixActuel: 2200,
    offres: 12,
    couleur: "#8B5E3C",
    minutesRestantes: 18,
  },
];

function useCompteARebours(minutesInitiales) {
  const [secondesRestantes, setSecondesRestantes] = useState(
    minutesInitiales * 60,
  );

  useEffect(() => {
    if (secondesRestantes <= 0) return;
    const interval = setInterval(() => {
      setSecondesRestantes((s) => s - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [secondesRestantes]);

  const heures = Math.floor(secondesRestantes / 3600);
  const minutes = Math.floor((secondesRestantes % 3600) / 60);
  const secondes = secondesRestantes % 60;

  const pad = (n) => String(n).padStart(2, "0");

  return {
    affichage: `${pad(heures)}:${pad(minutes)}:${pad(secondes)}`,
    urgent: secondesRestantes < 1800,
    termine: secondesRestantes <= 0,
  };
}

function CarteEnchere({ enchere }) {
  const { affichage, urgent, termine } = useCompteARebours(
    enchere.minutesRestantes,
  );

  return (
    <div className="flex flex-col rounded-2xl overflow-hidden border border-sable-fonce bg-sable hover:shadow-md transition-shadow group">
      {/* Image placeholder */}
      <div
        className="h-44 flex items-center justify-center relative"
        style={{ backgroundColor: enchere.couleur + "22" }}
      >
        <div
          className="w-16 h-16 rounded-full opacity-30"
          style={{ backgroundColor: enchere.couleur }}
        ></div>

        {/* Badge compte a rebours */}
        <div
          className={`absolute top-3 right-3 px-3 py-1.5 rounded-full text-xs font-bold font-display ${urgent ? "bg-red-500 text-white" : "bg-encre/80 text-sable"}`}
        >
          {termine ? "Terminee" : affichage}
        </div>

        {/* Badge nombre d offres */}
        <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full text-xs font-medium bg-sable text-encre/70">
          {enchere.offres} offres
        </div>
      </div>

      {/* Infos */}
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-encre/40 uppercase tracking-wider">
            {enchere.region}
          </span>
          <h3 className="font-display font-semibold text-encre group-hover:text-terre transition-colors">
            {enchere.nom}
          </h3>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-encre/40">Prix de depart</span>
            <span className="text-sm text-encre/60 line-through">
              {enchere.prixDepart} MAD
            </span>
          </div>
          <div className="flex flex-col gap-0.5 items-end">
            <span className="text-xs text-encre/40">Offre actuelle</span>
            <span className="font-display font-bold text-terre text-xl">
              {enchere.prixActuel} MAD
            </span>
          </div>
        </div>

        <Link
          to="/encheres"
          className={`text-sm font-medium text-center px-4 py-2.5 rounded-full transition-colors ${urgent && !termine ? "bg-terre text-sable hover:bg-terre/90" : "border border-encre/20 text-encre hover:border-terre hover:text-terre"}`}
        >
          {termine
            ? "Voir les resultats"
            : urgent
              ? "Encherir maintenant"
              : "Voir l'enchere"}
        </Link>
      </div>
    </div>
  );
}

function EncheresEnCours() {
  return (
    <section id="encheres" className="py-24 px-6 bg-sable-fonce/30">
      <div className="max-w-6xl mx-auto flex flex-col gap-12">
        {/* En-tete */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-4 max-w-xl">
            <span className="text-sm font-medium text-terre uppercase tracking-widest">
              En direct
            </span>
            <h2 className="font-display text-4xl font-bold text-encre leading-tight">
              Encheres en cours
            </h2>
            <p className="text-encre/60 leading-relaxed">
              Des pieces rares mises aux encheres par nos artisans. Faites une
              offre avant la fin du compte a rebours.
            </p>
          </div>
          <Link
            to="/encheres"
            className="shrink-0 text-sm font-medium border border-encre/20 text-encre px-5 py-2.5 rounded-full hover:border-terre hover:text-terre transition-colors self-start md:self-auto"
          >
            Voir toutes les encheres
          </Link>
        </div>

        {/* Grille encheres */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {encheres.map((enchere) => (
            <CarteEnchere key={enchere.id} enchere={enchere} />
          ))}
        </div>

        {/* Bandeau informatif */}
        <div className="flex items-start gap-4 bg-sable border border-sable-fonce rounded-2xl p-6">
          <span className="text-2xl">🔒</span>
          <div className="flex flex-col gap-1">
            <span className="font-display font-semibold text-encre text-sm">
              Encheres securisees
            </span>
            <p className="text-encre/50 text-sm leading-relaxed">
              Chaque enchere est supervisee par notre equipe. Le paiement
              n&apos;est effectue qu&apos;apres validation de
              l&apos;authenticite de la piece.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EncheresEnCours;
