import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "../../api/axios";

function Etoiles({ note }) {
  return (
    <span className="text-terre text-sm">
      {"★".repeat(Math.round(note))}
      <span className="text-encre/20">{"★".repeat(5 - Math.round(note))}</span>
    </span>
  );
}

function CarteArtisan({ artisan }) {
  const profil = artisan.artisanProfil || {};
  return (
    <div className="flex flex-col gap-5 p-6 rounded-2xl border border-sable-fonce bg-sable hover:shadow-md transition-shadow group">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-full flex items-center justify-center shrink-0 text-sable font-display font-bold text-lg bg-terre">
          {artisan.prenom?.[0]}
          {artisan.nom?.[0]}
        </div>

        <div className="flex flex-col gap-1 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-display font-bold text-encre group-hover:text-terre transition-colors">
              {artisan.prenom} {artisan.nom}
            </h3>
            {profil.badge && (
              <span className="text-xs font-medium bg-majorelle/10 text-majorelle px-2 py-0.5 rounded-full">
                Verifie
              </span>
            )}
          </div>
          <span className="text-sm text-encre/50">
            {artisan.ville}
            {profil.region ? `, ${profil.region}` : ""}
          </span>
          {profil.specialite && (
            <span className="text-xs text-terre font-medium">
              {profil.specialite}
            </span>
          )}
        </div>
      </div>

      {profil.bio && (
        <p className="text-sm text-encre/60 leading-relaxed line-clamp-3">
          {profil.bio}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 py-4 border-t border-b border-sable-fonce">
        <div className="flex flex-col gap-0.5 items-center">
          <span className="font-display font-bold text-encre">
            {profil.experience || 0}
          </span>
          <span className="text-xs text-encre/40 text-center">Ans d exp.</span>
        </div>
        <div className="flex flex-col gap-0.5 items-center">
          <span className="font-display font-bold text-terre">
            {profil.noteMoyenne || "—"}
          </span>
          <span className="text-xs text-encre/40 text-center">Note</span>
        </div>
      </div>

      <Link
        to={`/artisans/${artisan._id}`}
        className="text-sm font-medium text-center border border-encre/20 text-encre px-4 py-2.5 rounded-full hover:border-terre hover:text-terre transition-colors"
      >
        Voir la boutique
      </Link>
    </div>
  );
}

function ArtisansEnAvant() {
  const [artisans, setArtisans] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    const charger = async () => {
      try {
        const { data } = await axios.get("/auth/artisans");
        // On ne montre que les artisans valides, max 3
        setArtisans(
          data.filter((a) => a.artisanProfil?.statut === "valide").slice(0, 3),
        );
      } catch {
        setArtisans([]);
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, []);

  if (chargement || artisans.length === 0) return null;

  return (
    <section id="artisans" className="py-24 px-6 bg-sable">
      <div className="max-w-6xl mx-auto flex flex-col gap-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-4 max-w-xl">
            <span className="text-sm font-medium text-terre uppercase tracking-widest">
              Nos createurs
            </span>
            <h2 className="font-display text-4xl font-bold text-encre leading-tight">
              Artisans mis en avant
            </h2>
            <p className="text-encre/60 leading-relaxed">
              Derriere chaque tapis, il y a une histoire et un savoir-faire
              unique.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {artisans.map((artisan) => (
            <CarteArtisan key={artisan._id} artisan={artisan} />
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-terre/5 border border-terre/20 rounded-2xl p-8">
          <div className="flex flex-col gap-2">
            <h3 className="font-display font-bold text-encre text-xl">
              Vous etes artisan ?
            </h3>
            <p className="text-encre/60 text-sm">
              Rejoignez notre communaute et vendez vos creations a des acheteurs
              du monde entier.
            </p>
          </div>
          <Link
            to="/inscription?role=artisan"
            className="shrink-0 bg-terre text-sable font-medium px-6 py-3 rounded-full hover:bg-terre/90 transition-colors text-sm"
          >
            Creer ma boutique
          </Link>
        </div>
      </div>
    </section>
  );
}

export default ArtisansEnAvant;
