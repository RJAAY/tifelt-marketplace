import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

function Etoiles({ note, taille = "text-sm" }) {
  return (
    <span className={`text-terre ${taille}`}>
      {"★".repeat(Math.round(note))}
      <span className="text-encre/20">{"★".repeat(5 - Math.round(note))}</span>
    </span>
  );
}

function FormulaireAvis({ produitId, commandeId, onAvisCree }) {
  const [note, setNote] = useState(5);
  const [noteSurvol, setNoteSurvol] = useState(0);
  const [commentaire, setCommentaire] = useState("");
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!commentaire.trim()) {
      setErreur("Veuillez ecrire un commentaire.");
      return;
    }
    try {
      setChargement(true);
      setErreur("");
      const { data } = await axios.post("/reviews", {
        produitId,
        commandeId,
        note,
        commentaire,
      });
      onAvisCree(data);
      setCommentaire("");
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setChargement(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 p-5 rounded-2xl border border-terre/20 bg-terre/5"
    >
      <span className="font-display font-semibold text-encre text-sm">
        Laisser un avis
      </span>

      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setNote(n)}
            onMouseEnter={() => setNoteSurvol(n)}
            onMouseLeave={() => setNoteSurvol(0)}
            className="text-2xl transition-colors"
          >
            <span
              className={
                (noteSurvol || note) >= n ? "text-terre" : "text-encre/20"
              }
            >
              ★
            </span>
          </button>
        ))}
      </div>

      <textarea
        value={commentaire}
        onChange={(e) => setCommentaire(e.target.value)}
        placeholder="Partagez votre experience avec ce produit..."
        rows={3}
        maxLength={500}
        className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm placeholder:text-encre/30 focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors resize-none"
      />

      {erreur && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-xs px-3 py-2 rounded-lg">
          {erreur}
        </div>
      )}

      <button
        type="submit"
        disabled={chargement}
        className="self-start bg-terre text-sable font-medium px-5 py-2 rounded-full hover:bg-terre/90 transition-colors text-sm disabled:opacity-60"
      >
        {chargement ? "Envoi..." : "Publier mon avis"}
      </button>
    </form>
  );
}

function SectionAvis({ produitId }) {
  const { estConnecte } = useAuth();
  const navigate = useNavigate();

  const [avis, setAvis] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [peutNoter, setPeutNoter] = useState(false);
  const [commandeId, setCommandeId] = useState(null);
  const [raisonBloquee, setRaisonBloquee] = useState("");

  const charger = async () => {
    try {
      const { data } = await axios.get(`/reviews/produit/${produitId}`);
      setAvis(data);
    } catch {
      setAvis([]);
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, [produitId]);

  useEffect(() => {
    if (!estConnecte) return;
    const verifier = async () => {
      try {
        const { data } = await axios.get(`/reviews/peut-noter/${produitId}`);
        setPeutNoter(data.peutNoter);
        if (data.peutNoter) setCommandeId(data.commandeId);
        else setRaisonBloquee(data.raison);
      } catch {
        setPeutNoter(false);
      }
    };
    verifier();
  }, [estConnecte, produitId]);

  const noteMoyenne =
    avis.length > 0
      ? avis.reduce((acc, a) => acc + a.note, 0) / avis.length
      : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-display font-bold text-encre">
            Avis clients
          </span>
          {avis.length > 0 && (
            <div className="flex items-center gap-1.5">
              <Etoiles note={noteMoyenne} />
              <span className="text-sm text-encre/50">
                {noteMoyenne.toFixed(1)} ({avis.length} avis)
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Formulaire si autorise */}
      {estConnecte && peutNoter && commandeId && (
        <FormulaireAvis
          produitId={produitId}
          commandeId={commandeId}
          onAvisCree={(nouvelAvis) => {
            setAvis((prev) => [nouvelAvis, ...prev]);
            setPeutNoter(false);
          }}
        />
      )}

      {estConnecte && !peutNoter && raisonBloquee === "pas_achete" && (
        <p className="text-xs text-encre/40 italic">
          Vous devez avoir achete et recu ce produit pour laisser un avis.
        </p>
      )}

      {!estConnecte && (
        <button
          onClick={() => navigate("/connexion")}
          className="text-xs text-terre hover:underline self-start"
        >
          Connectez-vous pour laisser un avis
        </button>
      )}

      {/* Liste avis */}
      {chargement ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-xl bg-sable-fonce animate-pulse"
            ></div>
          ))}
        </div>
      ) : avis.length === 0 ? (
        <p className="text-sm text-encre/40">
          Aucun avis pour le moment. Soyez le premier a donner votre avis !
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {avis.map((a) => (
            <div
              key={a._id}
              className="flex flex-col gap-2 p-4 rounded-xl border border-sable-fonce"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-terre flex items-center justify-center text-sable text-xs font-display font-bold">
                    {a.client?.prenom?.[0]}
                    {a.client?.nom?.[0]}
                  </div>
                  <span className="text-sm font-medium text-encre">
                    {a.client?.prenom} {a.client?.nom?.[0]}.
                  </span>
                </div>
                <Etoiles note={a.note} />
              </div>
              <p className="text-sm text-encre/60 leading-relaxed">
                {a.commentaire}
              </p>
              <span className="text-xs text-encre/30">
                {new Date(a.createdAt).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SectionAvis;
