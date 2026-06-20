import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ConnexionPage() {
  const navigate = useNavigate();
  const { connecter, estConnecte } = useAuth();
  const [form, setForm] = useState({
    email: "",
    motDePasse: "",
    sesouvenir: false,
  });
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    if (estConnecte) navigate("/");
  }, [estConnecte, navigate]);

  const handleChange = (champ) => (e) => {
    const valeur =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [champ]: valeur }));
    setErreur("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.motDePasse) {
      setErreur("Veuillez remplir tous les champs.");
      return;
    }
    try {
      setChargement(true);
      await connecter(form.email, form.motDePasse);
      navigate("/");
    } catch (err) {
      setErreur(
        err.response?.data?.message || "Email ou mot de passe incorrect.",
      );
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <header className="border-b border-sable-fonce px-6 h-16 flex items-center justify-between">
        <Link to="/" className="font-display text-xl font-bold text-encre">
          TIFELT
        </Link>
        <Link
          to="/inscription"
          className="text-sm text-encre/50 hover:text-terre transition-colors"
        >
          Pas encore inscrit ? Creer un compte
        </Link>
      </header>
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-3xl font-bold text-encre">
              Connexion
            </h1>
            <p className="text-encre/50 text-sm">Bon retour sur TIFELT.</p>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium text-encre">
                Email <span className="text-terre">*</span>
              </label>
              <input
                id="email"
                type="email"
                placeholder="votre@email.com"
                value={form.email}
                onChange={handleChange("email")}
                required
                className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm placeholder:text-encre/30 focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="motDePasse"
                  className="text-sm font-medium text-encre"
                >
                  Mot de passe <span className="text-terre">*</span>
                </label>
                <Link
                  to="/mot-de-passe-oublie"
                  className="text-xs text-terre hover:underline"
                >
                  Mot de passe oublie ?
                </Link>
              </div>
              <input
                id="motDePasse"
                type="password"
                placeholder="Votre mot de passe"
                value={form.motDePasse}
                onChange={handleChange("motDePasse")}
                required
                className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm placeholder:text-encre/30 focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
              />
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.sesouvenir}
                onChange={handleChange("sesouvenir")}
                className="w-4 h-4 accent-terre cursor-pointer"
              />
              <span className="text-sm text-encre/60">Se souvenir de moi</span>
            </label>
            {erreur && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                {erreur}
              </div>
            )}
            <button
              type="submit"
              disabled={chargement}
              className="w-full bg-terre text-sable font-medium py-3.5 rounded-full hover:bg-terre/90 transition-colors font-display mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {chargement ? "Connexion en cours..." : "Se connecter"}
            </button>
          </form>
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-sable-fonce"></div>
            <span className="text-xs text-encre/30 uppercase tracking-wider">
              ou
            </span>
            <div className="flex-1 h-px bg-sable-fonce"></div>
          </div>
          <div className="flex flex-col gap-3">
            <span className="text-xs text-encre/40 text-center uppercase tracking-wider">
              Pas encore de compte ?
            </span>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/inscription?role=client"
                className="text-sm font-medium text-center border border-encre/20 text-encre px-4 py-3 rounded-full hover:border-terre hover:text-terre transition-colors"
              >
                Compte Client
              </Link>
              <Link
                to="/inscription?role=artisan"
                className="text-sm font-medium text-center bg-terre/10 text-terre border border-terre/20 px-4 py-3 rounded-full hover:bg-terre hover:text-sable transition-colors"
              >
                Compte Artisan
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConnexionPage;
