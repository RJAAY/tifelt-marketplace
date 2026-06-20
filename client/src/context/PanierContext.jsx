import { createContext, useContext, useState, useEffect } from "react";

const PanierContext = createContext(null);

export const usePanier = () => {
  const context = useContext(PanierContext);
  if (!context)
    throw new Error("usePanier doit etre utilise dans un PanierProvider");
  return context;
};

export function PanierProvider({ children }) {
  const [items, setItems] = useState([]);

  // Charger le panier depuis localStorage au demarrage
  useEffect(() => {
    try {
      const panierSauvegarde = localStorage.getItem("tifelt_panier");
      if (panierSauvegarde) setItems(JSON.parse(panierSauvegarde));
    } catch {
      setItems([]);
    }
  }, []);

  // Sauvegarder le panier dans localStorage a chaque changement
  useEffect(() => {
    localStorage.setItem("tifelt_panier", JSON.stringify(items));
  }, [items]);

  const ajouterAuPanier = (produit, quantite = 1) => {
    setItems((prev) => {
      const existant = prev.find((item) => item._id === produit._id);
      if (existant) {
        return prev.map((item) =>
          item._id === produit._id
            ? { ...item, quantite: item.quantite + quantite }
            : item,
        );
      }
      return [...prev, { ...produit, quantite }];
    });
  };

  const retirerDuPanier = (produitId) => {
    setItems((prev) => prev.filter((item) => item._id !== produitId));
  };

  const modifierQuantite = (produitId, quantite) => {
    if (quantite <= 0) {
      retirerDuPanier(produitId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item._id === produitId ? { ...item, quantite } : item,
      ),
    );
  };

  const viderPanier = () => setItems([]);

  const totalItems = items.reduce((acc, item) => acc + item.quantite, 0);
  const totalPrix = items.reduce(
    (acc, item) => acc + item.prix * item.quantite,
    0,
  );
  const fraisLivraison = totalPrix > 2000 ? 0 : items.length > 0 ? 150 : 0;

  return (
    <PanierContext.Provider
      value={{
        items,
        ajouterAuPanier,
        retirerDuPanier,
        modifierQuantite,
        viderPanier,
        totalItems,
        totalPrix,
        fraisLivraison,
        totalAvecLivraison: totalPrix + fraisLivraison,
      }}
    >
      {children}
    </PanierContext.Provider>
  );
}
