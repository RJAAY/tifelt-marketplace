import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useAuth } from "../../context/AuthContext";
import axios from "../../api/axios";

const regionsMaroc = [
  "Tanger-Tetouan-Al Hoceima",
  "Oriental",
  "Fes-Meknes",
  "Rabat-Sale-Kenitra",
  "Beni Mellal-Khenifra",
  "Casablanca-Settat",
  "Marrakech-Safi",
  "Draa-Tafilalet",
  "Souss-Massa",
  "Guelmim-Oued Noun",
  "Laayoune-Sakia El Hamra",
  "Dakhla-Oued Ed-Dahab",
];

const specialites = [
  "Tapis Berbere",
  "Kilim",
  "Beni Ourain",
  "Boucherouite",
  "Taznakht",
  "Hanbel",
  "Tapis du Moyen Atlas",
  "Autre",
];

function ChampTexte({
  label,
  id,
  type,
  placeholder,
  value,
  onChange,
  required,
  note,
}) {
  const inputType = type || "text";
  const isRequired = required !== false;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-encre">
        {label} {isRequired && <span className="text-terre">*</span>}
      </label>
      <input
        id={id}
        type={inputType}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={isRequired}
        className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm placeholder:text-encre/30 focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors"
      />
      {note && <span className="text-xs text-encre/40">{note}</span>}
    </div>
  );
}

function ChampSelect({ label, id, options, value, onChange }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-encre">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors cursor-pointer"
      >
        <option value="">Selectionner...</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

function ModifierProfilPage() {
  const { utilisateur, mettreAJourUtilisateur } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    ville: "",
    telephone: "",
    region: "",
    specialite: "",
    experience: "",
    bio: "",
  });

  const [mdp, setMdp] = useState({
    motDePasse: "",
    nouveauMotDePasse: "",
    confirmerNouveauMotDePasse: "",
  });

  const [onglet, setOnglet] = useState("infos");
  const [chargement, setChargement] = useState(false);
  const [succes, setSucces] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    if (!utilisateur) {
      navigate("/connexion");
      return;
    }
    setForm({
      prenom: utilisateur.prenom || "",
      nom: utilisateur.nom || "",
      ville: utilisateur.ville || "",
      telephone: utilisateur.telephone || "",
      region: utilisateur.artisanProfil?.region || "",
      specialite: utilisateur.artisanProfil?.specialite || "",
      experience: utilisateur.artisanProfil?.experience || "",
      bio: utilisateur.artisanProfil?.bio || "",
    });
  }, [utilisateur, navigate]);

  const handleChange = (champ) => (e) => {
    setForm((prev) => ({ ...prev, [champ]: e.target.value }));
    setErreur("");
    setSucces("");
  };

  const handleMdpChange = (champ) => (e) => {
    setMdp((prev) => ({ ...prev, [champ]: e.target.value }));
    setErreur("");
    setSucces("");
  };

  const handleSubmitInfos = async (e) => {
    e.preventDefault();
    try {
      setChargement(true);
      setErreur("");
      const { data } = await axios.put("/auth/profil", form);
      mettreAJourUtilisateur(data);
      navigate(dashboardLien, {
        state: { succes: "Profil mis a jour avec succes !" },
      });
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setChargement(false);
    }
  };

  const handleSubmitMdp = async (e) => {
    e.preventDefault();
    if (mdp.nouveauMotDePasse !== mdp.confirmerNouveauMotDePasse) {
      setErreur("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }
    if (mdp.nouveauMotDePasse.length < 8) {
      setErreur("Le nouveau mot de passe doit contenir au moins 8 caracteres.");
      return;
    }
    try {
      setChargement(true);
      setErreur("");
      await axios.put("/auth/profil", {
        motDePasse: mdp.motDePasse,
        nouveauMotDePasse: mdp.nouveauMotDePasse,
      });
      navigate(dashboardLien, {
        state: { succes: "Mot de passe modifie avec succes !" },
      });
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setChargement(false);
    }
  };

  const dashboardLien =
    utilisateur?.role === "artisan"
      ? "/dashboard/artisan"
      : utilisateur?.role === "admin"
        ? "/dashboard/admin"
        : "/dashboard";

  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8">
          {/* En-tete */}
          <div className="flex items-center gap-4">
            <Link
              to={dashboardLien}
              className="text-encre/40 hover:text-terre transition-colors text-sm"
            >
              ← Retour au dashboard
            </Link>
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl font-bold text-encre">
              Mon profil
            </h1>
            <p className="text-encre/50 text-sm">{utilisateur?.email}</p>
          </div>

          {/* Onglets */}
          <div className="flex gap-1 bg-sable-fonce/40 rounded-full p-1 w-fit">
            {[
              { id: "infos", label: "Informations" },
              { id: "mdp", label: "Mot de passe" },
            ].map((o) => (
              <button
                key={o.id}
                onClick={() => {
                  setOnglet(o.id);
                  setErreur("");
                  setSucces("");
                }}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  onglet === o.id
                    ? "bg-sable text-encre shadow-sm"
                    : "text-encre/50 hover:text-encre"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>

          {/* Messages */}
          {succes && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl">
              {succes}
            </div>
          )}
          {erreur && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
              {erreur}
            </div>
          )}

          {/* Onglet Informations */}
          {onglet === "infos" && (
            <form onSubmit={handleSubmitInfos} className="flex flex-col gap-6">
              <div className="flex flex-col gap-5 p-6 rounded-2xl border border-sable-fonce">
                <span className="font-display font-semibold text-encre">
                  Informations generales
                </span>

                <div className="grid grid-cols-2 gap-4">
                  <ChampTexte
                    label="Prenom"
                    id="prenom"
                    placeholder="Votre prenom"
                    value={form.prenom}
                    onChange={handleChange("prenom")}
                  />
                  <ChampTexte
                    label="Nom"
                    id="nom"
                    placeholder="Votre nom"
                    value={form.nom}
                    onChange={handleChange("nom")}
                  />
                </div>

                <ChampTexte
                  label="Ville"
                  id="ville"
                  placeholder="Votre ville"
                  value={form.ville}
                  onChange={handleChange("ville")}
                  required={false}
                />

                <ChampTexte
                  label="Telephone"
                  id="telephone"
                  type="tel"
                  placeholder="+212 6XX XXX XXX"
                  value={form.telephone}
                  onChange={handleChange("telephone")}
                  required={false}
                />
              </div>

              {/* Champs artisan */}
              {utilisateur?.role === "artisan" && (
                <div className="flex flex-col gap-5 p-6 rounded-2xl border border-sable-fonce">
                  <span className="font-display font-semibold text-encre">
                    Profil artisan
                  </span>

                  <ChampSelect
                    label="Region"
                    id="region"
                    options={regionsMaroc}
                    value={form.region}
                    onChange={handleChange("region")}
                  />
                  <ChampSelect
                    label="Specialite"
                    id="specialite"
                    options={specialites}
                    value={form.specialite}
                    onChange={handleChange("specialite")}
                  />

                  <ChampTexte
                    label="Annees d experience"
                    id="experience"
                    type="number"
                    placeholder="Ex: 10"
                    value={form.experience}
                    onChange={handleChange("experience")}
                    required={false}
                  />

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="bio"
                      className="text-sm font-medium text-encre"
                    >
                      Biographie
                    </label>
                    <textarea
                      id="bio"
                      value={form.bio}
                      onChange={handleChange("bio")}
                      maxLength={300}
                      rows={4}
                      placeholder="Decrivez votre savoir-faire..."
                      className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm placeholder:text-encre/30 focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors resize-none"
                    />
                    <span className="text-xs text-encre/40 text-right">
                      {form.bio.length}/300
                    </span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={chargement}
                className="w-full bg-terre text-sable font-medium py-3.5 rounded-full hover:bg-terre/90 transition-colors font-display disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {chargement
                  ? "Enregistrement..."
                  : "Enregistrer les modifications"}
              </button>
            </form>
          )}

          {/* Onglet Mot de passe */}
          {onglet === "mdp" && (
            <form onSubmit={handleSubmitMdp} className="flex flex-col gap-6">
              <div className="flex flex-col gap-5 p-6 rounded-2xl border border-sable-fonce">
                <span className="font-display font-semibold text-encre">
                  Changer le mot de passe
                </span>

                <ChampTexte
                  label="Mot de passe actuel"
                  id="motDePasse"
                  type="password"
                  placeholder="Votre mot de passe actuel"
                  value={mdp.motDePasse}
                  onChange={handleMdpChange("motDePasse")}
                />
                <ChampTexte
                  label="Nouveau mot de passe"
                  id="nouveauMotDePasse"
                  type="password"
                  placeholder="Minimum 8 caracteres"
                  value={mdp.nouveauMotDePasse}
                  onChange={handleMdpChange("nouveauMotDePasse")}
                  note="Au moins 8 caracteres"
                />
                <ChampTexte
                  label="Confirmer le nouveau mot de passe"
                  id="confirmerNouveauMotDePasse"
                  type="password"
                  placeholder="Repetez le nouveau mot de passe"
                  value={mdp.confirmerNouveauMotDePasse}
                  onChange={handleMdpChange("confirmerNouveauMotDePasse")}
                />
              </div>

              <button
                type="submit"
                disabled={chargement}
                className="w-full bg-terre text-sable font-medium py-3.5 rounded-full hover:bg-terre/90 transition-colors font-display disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {chargement
                  ? "Modification en cours..."
                  : "Changer le mot de passe"}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default ModifierProfilPage;
