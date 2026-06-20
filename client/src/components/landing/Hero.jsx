import { Link } from "react-router-dom";
import heroImage from "../../assets/hero-tapis.jpg";

function Hero() {
  return (
    <section
      id="accueil"
      className="min-h-screen bg-sable flex flex-col justify-center px-6 py-20"
    >
      <div className="max-w-6xl mx-auto w-full grid md:grid-cols-2 gap-12 items-center">
        {/* Colonne gauche - Texte */}
        <div className="flex flex-col gap-6">
          <span className="text-sm font-medium text-terre uppercase tracking-widest">
            Plateforme artisanale marocaine
          </span>

          <h1 className="font-display text-5xl md:text-6xl font-bold text-encre leading-tight">
            L&apos;artisanat marocain, sans intermediaire
          </h1>

          <p className="text-encre/70 text-lg leading-relaxed">
            Decouvrez des tapis uniques, creez un lien direct avec les artisans,
            et participez a des encheres exclusives.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mt-2">
            <Link
              to="/catalogue"
              className="bg-terre text-sable font-medium px-6 py-3 rounded-full text-center hover:bg-terre/90 transition-colors"
            >
              Explorer le catalogue
            </Link>
            <a
              href="#rejoindre"
              className="border border-encre/30 text-encre font-medium px-6 py-3 rounded-full text-center hover:border-terre hover:text-terre transition-colors"
            >
              Rejoindre la plateforme
            </a>
          </div>
        </div>

        {/* Colonne droite - Vraie image */}
        <div className="hidden md:flex items-center justify-center">
          <div className="w-full aspect-square max-w-md rounded-3xl overflow-hidden">
            <img
              src={heroImage}
              alt="Tapis marocain artisanal"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Stats rapides */}
      <div className="max-w-6xl mx-auto w-full mt-20 grid grid-cols-3 gap-8 border-t border-sable-fonce pt-10">
        <div className="flex flex-col gap-1">
          <span className="font-display text-3xl font-bold text-terre">
            +120
          </span>
          <span className="text-sm text-encre/60">Artisans partenaires</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-display text-3xl font-bold text-terre">
            +850
          </span>
          <span className="text-sm text-encre/60">Tapis disponibles</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-display text-3xl font-bold text-terre">12</span>
          <span className="text-sm text-encre/60">Regions du Maroc</span>
        </div>
      </div>
    </section>
  );
}

export default Hero;
