import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "../../api/axios";

function CarteProduit({ produit }) {
  return (
    <div className="flex flex-col rounded-2xl overflow-hidden border border-sable-fonce bg-sable hover:shadow-md transition-shadow group">
      <div className="h-48 bg-sable-fonce flex items-center justify-center overflow-hidden">
        {produit.images && produit.images.length > 0 ? (
          <img
            src={produit.images[0].url}
            alt={produit.nom}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-sable opacity-60"></div>
        )}
      </div>
      <div className="flex flex-col gap-3 p-5">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-encre/40 uppercase tracking-wider">
            {produit.region || "Maroc"}
          </span>
          <h3 className="font-display font-semibold text-encre group-hover:text-terre transition-colors line-clamp-1">
            {produit.nom}
          </h3>
          <span className="text-xs text-encre/50">{produit.matiere}</span>
        </div>
        {produit.noteMoyenne > 0 && (
          <span className="text-terre text-xs">
            {"★".repeat(Math.floor(produit.noteMoyenne))}
          </span>
        )}
        <div className="flex items-center justify-between mt-1">
          <span className="font-display font-bold text-encre text-lg">
            {produit.prix} MAD
          </span>
          <Link
            to={`/produits/${produit._id}`}
            className="text-xs font-medium text-terre border border-terre/30 px-3 py-1.5 rounded-full hover:bg-terre hover:text-sable transition-colors"
          >
            Voir le produit
          </Link>
        </div>
      </div>
    </div>
  );
}

function ProduitsPopulaires() {
  const [produits, setProduits] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    const charger = async () => {
      try {
        const { data } = await axios.get("/products?limite=6&tri=note");
        setProduits(data.produits);
      } catch {
        // Silencieux - la section reste vide si erreur
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, []);

  if (chargement || produits.length === 0) return null;

  return (
    <section id="produits" className="py-24 px-6 bg-sable">
      <div className="max-w-6xl mx-auto flex flex-col gap-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-4 max-w-xl">
            <span className="text-sm font-medium text-terre uppercase tracking-widest">
              Selection du moment
            </span>
            <h2 className="font-display text-4xl font-bold text-encre leading-tight">
              Produits populaires
            </h2>
            <p className="text-encre/60 leading-relaxed">
              Les pieces les plus appreciees par notre communaute.
            </p>
          </div>
          <Link
            to="/catalogue"
            className="shrink-0 text-sm font-medium border border-encre/20 text-encre px-5 py-2.5 rounded-full hover:border-terre hover:text-terre transition-colors self-start md:self-auto"
          >
            Voir tout le catalogue
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {produits.map((produit) => (
            <CarteProduit key={produit._id} produit={produit} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProduitsPopulaires;
