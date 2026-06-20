import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePanier } from "../context/PanierContext";

function Navbar() {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { utilisateur, estConnecte, deconnecter } = useAuth();
  const { totalItems } = usePanier();
  const navigate = useNavigate();
  const location = useLocation();
  const estSurAccueil = location.pathname === "/";

  const liens = [
    { nom: "Accueil", ancre: "accueil" },
    { nom: "Encheres", ancre: "encheres" },
  ];

  const handleLienClick = (ancre) => {
    setMenuOuvert(false);
    if (estSurAccueil) {
      const element = document.getElementById(ancre);
      if (element) element.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/");
      setTimeout(() => {
        const element = document.getElementById(ancre);
        if (element) element.scrollIntoView({ behavior: "smooth" });
      }, 300);
    }
  };

  const handleDeconnexion = async () => {
    await deconnecter();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-sable border-b border-sable-fonce">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-tight text-encre"
        >
          TIFELT
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link
            to="/catalogue"
            className="text-sm font-medium text-encre/70 hover:text-terre transition-colors"
          >
            Catalogue
          </Link>
          {liens.map((lien) => {
            return (
              <button
                key={lien.nom}
                onClick={() => handleLienClick(lien.ancre)}
                className="text-sm font-medium text-encre/70 hover:text-terre transition-colors"
              >
                {lien.nom}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Link
            to="/apropos"
            className="text-sm font-medium text-encre/70 hover:text-terre transition-colors"
          >
            A propos
          </Link>

          {/* Icone panier - cachee pour artisans et admins */}
          {(!estConnecte || utilisateur?.role === "client") && (
            <Link
              to="/panier"
              className="relative flex items-center justify-center w-9 h-9 rounded-full hover:bg-sable-fonce transition-colors"
            >
              <span className="text-lg">🛒</span>
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-terre text-sable text-xs font-bold rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
          )}

          {estConnecte ? (
            <>
              <span className="text-sm text-encre/60">
                Bonjour,{" "}
                <span className="font-medium text-encre">
                  {utilisateur.prenom}
                </span>
              </span>
              <Link
                to="/dashboard"
                className="text-sm font-medium text-encre/70 hover:text-terre transition-colors"
              >
                Mon espace
              </Link>
              <button
                onClick={handleDeconnexion}
                className="text-sm font-medium bg-terre text-sable px-4 py-2 rounded-full hover:bg-terre/90 transition-colors"
              >
                Deconnexion
              </button>
            </>
          ) : (
            <>
              <Link
                to="/connexion"
                className="text-sm font-medium text-encre/70 hover:text-terre transition-colors"
              >
                Connexion
              </Link>
              <Link
                to="/inscription"
                className="text-sm font-medium bg-terre text-sable px-4 py-2 rounded-full hover:bg-terre/90 transition-colors"
              >
                Inscription
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMenuOuvert(!menuOuvert)}
          className="md:hidden flex flex-col gap-1.5 p-2"
          aria-label="Menu"
        >
          <span className="w-6 h-0.5 bg-encre"></span>
          <span className="w-6 h-0.5 bg-encre"></span>
          <span className="w-6 h-0.5 bg-encre"></span>
        </button>
      </div>

      {menuOuvert && (
        <div className="md:hidden border-t border-sable-fonce px-6 py-4 flex flex-col gap-4">
          <Link
            to="/catalogue"
            onClick={() => setMenuOuvert(false)}
            className="text-sm font-medium text-encre/70 text-left"
          >
            Catalogue
          </Link>
          {liens.map((lien) => {
            return (
              <button
                key={lien.nom}
                onClick={() => handleLienClick(lien.ancre)}
                className="text-sm font-medium text-encre/70 text-left"
              >
                {lien.nom}
              </button>
            );
          })}
          <hr className="border-sable-fonce" />
          <Link
            to="/apropos"
            onClick={() => setMenuOuvert(false)}
            className="text-sm font-medium text-encre/70"
          >
            A propos
          </Link>
          {(!estConnecte || utilisateur?.role === "client") && (
            <Link
              to="/panier"
              onClick={() => setMenuOuvert(false)}
              className="text-sm font-medium text-encre/70 flex items-center gap-2"
            >
              <span>🛒</span> Panier {totalItems > 0 && `(${totalItems})`}
            </Link>
          )}
          {estConnecte ? (
            <>
              <span className="text-sm text-encre/60">
                Bonjour, {utilisateur.prenom}
              </span>
              <Link
                to="/dashboard"
                className="text-sm font-medium text-encre/70"
              >
                Mon espace
              </Link>
              <button
                onClick={handleDeconnexion}
                className="text-sm font-medium bg-terre text-sable px-4 py-2 rounded-full text-center"
              >
                Deconnexion
              </button>
            </>
          ) : (
            <>
              <Link
                to="/connexion"
                className="text-sm font-medium text-encre/70"
              >
                Connexion
              </Link>
              <Link
                to="/inscription"
                className="text-sm font-medium bg-terre text-sable px-4 py-2 rounded-full text-center"
              >
                Inscription
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;
