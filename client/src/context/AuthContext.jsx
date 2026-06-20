import { createContext, useContext, useState, useEffect } from "react";
import axios from "../api/axios";

// Creation du contexte
const AuthContext = createContext(null);

// Hook personnalise pour utiliser le contexte facilement
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit etre utilise dans un AuthProvider");
  }
  return context;
};

// Provider qui enveloppe toute l'app
export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement] = useState(true);

  // Au demarrage de l'app, on verifie si l'utilisateur est deja connecté
  // en essayant de recuperer son profil depuis le cookie JWT existant
  useEffect(() => {
    const verifierConnexion = async () => {
      try {
        const { data } = await axios.get("/auth/profil");
        setUtilisateur(data);
      } catch (error) {
        // Pas de cookie valide = pas connecte, c est normal
        setUtilisateur(null);
      } finally {
        setChargement(false);
      }
    };
    verifierConnexion();
  }, []);

  const inscrire = async (donneesFormulaire) => {
    const { data } = await axios.post("/auth/inscription", donneesFormulaire);
    setUtilisateur(data);
    return data;
  };

  const connecter = async (email, motDePasse) => {
    const { data } = await axios.post("/auth/connexion", { email, motDePasse });
    setUtilisateur(data);
    return data;
  };

  const deconnecter = async () => {
    await axios.post("/auth/deconnexion");
    setUtilisateur(null);
  };

  const mettreAJourUtilisateur = (nouvellesInfos) => {
    setUtilisateur((prev) => ({ ...prev, ...nouvellesInfos }));
  };

  const valeur = {
    utilisateur,
    chargement,
    inscrire,
    connecter,
    deconnecter,
    mettreAJourUtilisateur,
    estConnecte: !!utilisateur,
    estArtisan: utilisateur?.role === "artisan",
    estAdmin: utilisateur?.role === "admin",
  };

  // On n'affiche rien tant qu on verifie la connexion
  if (chargement) {
    return (
      <div className="min-h-screen bg-sable flex items-center justify-center">
        <span className="font-display text-encre/40">Chargement...</span>
      </div>
    );
  }

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}
