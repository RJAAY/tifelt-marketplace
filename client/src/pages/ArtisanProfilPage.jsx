import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import axios from "../api/axios";

function Etoiles({ note, taille = "text-sm" }) {
  return (
    <span className={`text-terre ${taille}`}>
      {"★".repeat(Math.round(note))}
      <span className="text-encre/20">{"★".repeat(5 - Math.round(note))}</span>
    </span>
  );
}

function CarteProduitArtisan({ produit }) {
  return (
    <Link
      to={`/produits/${produit._id}`}
      className="flex flex-col rounded-2xl overflow-hidden border border-sable-fonce bg-sable hover:shadow-md transition-shadow group"
    >
      <div className="h-40 bg-sable-fonce overflow-hidden">
        {produit.images?.[0] ? (
          <img
            src={produit.images[0].url}
            alt={produit.nom}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-encre/20 text-xs">Pas d image</span>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1 p-4">
        <span className="text-xs text-encre/40">{produit.region}</span>
        <h3 className="font-display font-semibold text-encre text-sm line-clamp-1 group-hover:text-terre transition-colors">
          {produit.nom}
        </h3>
        <span className="font-display font-bold text-terre text-sm">
          {produit.prix} MAD
        </span>
      </div>
    </Link>
  );
}

function ArtisanProfilPage() {
  const { id } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [produits, setProduits] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    const charger = async () => {
      try {
        const [resArtisan, resProduits] = await Promise.all([
          axios.get(`/auth/artisans/${id}`),
          axios.get(`/products?limite=50`),
        ]);
        setArtisan(resArtisan.data);
        // On filtre cote client les produits de cet artisan
        setProduits(
          resProduits.data.produits.filter((p) => p.artisan?._id === id),
        );
      } catch {
        setErreur("Artisan introuvable.");
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, [id]);

  if (chargement) {
    return (
      <div className="min-h-screen bg-sable flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <span className="font-display text-encre/40">Chargement...</span>
        </div>
      </div>
    );
  }

  if (erreur || !artisan) {
    return (
      <div className="min-h-screen bg-sable flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <p className="text-encre/50">{erreur}</p>
          <Link to="/catalogue" className="text-terre hover:underline text-sm">
            Retour au catalogue
          </Link>
        </div>
      </div>
    );
  }

  const profil = artisan.artisanProfil || {};

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* En-tete profil */}
        <div className="bg-sable-fonce/30 border-b border-sable-fonce py-12 px-6">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-terre flex items-center justify-center text-sable font-display font-bold text-3xl shrink-0">
              {artisan.prenom?.[0]}
              {artisan.nom?.[0]}
            </div>

            <div className="flex flex-col gap-2 flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="font-display text-2xl font-bold text-encre">
                  {artisan.prenom} {artisan.nom}
                </h1>
                {profil.badge && (
                  <span className="text-xs font-medium bg-majorelle/10 text-majorelle px-2.5 py-1 rounded-full">
                    Artisan verifie
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 flex-wrap text-sm text-encre/50">
                {artisan.ville && <span>{artisan.ville}</span>}
                {profil.region && <span>· {profil.region}</span>}
                {profil.specialite && <span>· {profil.specialite}</span>}
              </div>

              {profil.noteMoyenne > 0 && (
                <div className="flex items-center gap-2">
                  <Etoiles note={profil.noteMoyenne} taille="text-base" />
                  <span className="text-sm text-encre/50">
                    {profil.noteMoyenne} ({profil.nombreAvis} avis)
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-6">
              <div className="flex flex-col items-center gap-0.5">
                <span className="font-display text-2xl font-bold text-terre">
                  {produits.length}
                </span>
                <span className="text-xs text-encre/40">Produits</span>
              </div>
              {profil.experience && (
                <div className="flex flex-col items-center gap-0.5">
                  <span className="font-display text-2xl font-bold text-terre">
                    {profil.experience}
                  </span>
                  <span className="text-xs text-encre/40">Ans d exp.</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-6 py-12 flex flex-col gap-12">
          {/* Bio */}
          {profil.bio && (
            <div className="flex flex-col gap-3">
              <span className="font-display font-bold text-encre">
                A propos
              </span>
              <p className="text-encre/60 leading-relaxed text-sm max-w-2xl">
                {profil.bio}
              </p>
            </div>
          )}

          {/* Produits de l artisan */}
          <div className="flex flex-col gap-6">
            <span className="font-display font-bold text-encre">
              Creations de {artisan.prenom} ({produits.length})
            </span>

            {produits.length === 0 ? (
              <p className="text-sm text-encre/40">
                Aucun produit publie pour le moment.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {produits.map((produit) => (
                  <CarteProduitArtisan key={produit._id} produit={produit} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default ArtisanProfilPage;
