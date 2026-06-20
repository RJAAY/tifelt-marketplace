import { Link } from "react-router-dom";

const colonnes = [
  {
    titre: "Plateforme",
    liens: [
      { nom: "Catalogue", href: "/catalogue" },
      { nom: "Encheres", href: "/encheres" },
      { nom: "A propos", href: "/apropos" },
    ],
  },
  {
    titre: "Categories",
    liens: [
      { nom: "Tapis Berbere", href: "/catalogue" },
      { nom: "Kilim", href: "/catalogue" },
      { nom: "Beni Ourain", href: "/catalogue" },
      { nom: "Boucherouite", href: "/catalogue" },
    ],
  },
  {
    titre: "Compte",
    liens: [
      { nom: "Connexion", href: "/connexion" },
      { nom: "Inscription client", href: "/inscription?role=client" },
      { nom: "Inscription artisan", href: "/inscription?role=artisan" },
      { nom: "Mon espace", href: "/dashboard" },
    ],
  },
];

function Footer() {
  return (
    <footer className="bg-encre text-sable">
      <div className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-4 gap-12">
        <div className="flex flex-col gap-5">
          <span className="font-display text-2xl font-bold text-sable">
            TIFELT
          </span>
          <p className="text-sable/50 text-sm leading-relaxed">
            La premiere plateforme qui connecte les artisans tisserands
            marocains avec des acheteurs du monde entier.
          </p>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-sable/30 uppercase tracking-wider">
              Contact
            </span>
            <span className="text-sm text-sable/60">contact@tifelt.ma</span>
          </div>
        </div>

        {colonnes.map((colonne) => (
          <div key={colonne.titre} className="flex flex-col gap-5">
            <span className="text-xs font-semibold text-sable/40 uppercase tracking-widest">
              {colonne.titre}
            </span>
            <ul className="flex flex-col gap-3">
              {colonne.liens.map((lien) => (
                <li key={lien.nom}>
                  <Link
                    to={lien.href}
                    className="text-sm text-sable/60 hover:text-terre transition-colors"
                  >
                    {lien.nom}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-sable/10">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-sable/30">
            2024 TIFELT. Projet academique — tous droits reserves.
          </span>
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="text-xs text-sable/30 hover:text-sable/60 transition-colors"
            >
              Confidentialite
            </Link>
            <Link
              to="/"
              className="text-xs text-sable/30 hover:text-sable/60 transition-colors"
            >
              Conditions d&apos;utilisation
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
