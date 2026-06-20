import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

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
    </div>
  );
}

function ChampSelect({ label, id, options, value, onChange }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-encre">
        {label} <span className="text-terre">*</span>
      </label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        required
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

function ChampTextarea({ label, id, placeholder, value, onChange, max }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-encre">
        {label}
      </label>
      <textarea
        id={id}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        maxLength={max}
        rows={4}
        className="w-full px-4 py-3 rounded-xl border border-sable-fonce bg-sable text-encre text-sm placeholder:text-encre/30 focus:outline-none focus:border-terre focus:ring-1 focus:ring-terre transition-colors resize-none"
      />
      {max && (
        <span className="text-xs text-encre/40 text-right">
          {value.length}/{max} caracteres
        </span>
      )}
    </div>
  );
}

function ToggleRole({ role, setRole }) {
  return (
    <div className="flex bg-sable-fonce/50 rounded-full p-1">
      <button
        type="button"
        onClick={() => setRole("client")}
        className={`flex-1 py-2.5 px-6 rounded-full text-sm font-medium transition-colors ${role === "client" ? "bg-sable text-encre shadow-sm" : "text-encre/50 hover:text-encre"}`}
      >
        Je suis Client
      </button>
      <button
        type="button"
        onClick={() => setRole("artisan")}
        className={`flex-1 py-2.5 px-6 rounded-full text-sm font-medium transition-colors ${role === "artisan" ? "bg-terre text-sable shadow-sm" : "text-encre/50 hover:text-encre"}`}
      >
        Je suis Artisan
      </button>
    </div>
  );
}

function InscriptionPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { inscrire, estConnecte } = useAuth();
  const [role, setRole] = useState("client");
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    email: "",
    motDePasse: "",
    confirmerMotDePasse: "",
    ville: "",
    telephone: "",
    region: "",
    specialite: "",
    experience: "",
    bio: "",
    conditions: false,
  });

  useEffect(() => {
    if (estConnecte) navigate("/");
  }, [estConnecte, navigate]);

  useEffect(() => {
    const roleParam = searchParams.get("role");
    if (roleParam === "artisan" || roleParam === "client") setRole(roleParam);
  }, [searchParams]);

  const handleChange = (champ) => (e) => {
    const valeur =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [champ]: valeur }));
    setErreur("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.motDePasse !== form.confirmerMotDePasse) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }
    if (form.motDePasse.length < 8) {
      setErreur("Le mot de passe doit contenir au moins 8 caracteres.");
      return;
    }
    if (role === "artisan" && !form.conditions) {
      setErreur("Vous devez accepter les conditions d utilisation.");
      return;
    }
    try {
      setChargement(true);
      await inscrire({
        prenom: form.prenom,
        nom: form.nom,
        email: form.email,
        motDePasse: form.motDePasse,
        role,
        ville: form.ville,
        telephone: form.telephone,
        region: form.region,
        specialite: form.specialite,
        experience: form.experience,
        bio: form.bio,
      });
      navigate("/");
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue.");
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
          to="/connexion"
          className="text-sm text-encre/50 hover:text-terre transition-colors"
        >
          Deja inscrit ? Connexion
        </Link>
      </header>
      <div className="flex-1 flex items-start justify-center px-6 py-12">
        <div className="w-full max-w-lg flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-3xl font-bold text-encre">
              Creer un compte
            </h1>
            <p className="text-encre/50 text-sm">
              Rejoignez la communaute TIFELT en quelques minutes.
            </p>
          </div>
          <ToggleRole role={role} setRole={setRole} />
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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
              label="Email"
              id="email"
              type="email"
              placeholder="votre@email.com"
              value={form.email}
              onChange={handleChange("email")}
            />
            <ChampTexte
              label="Mot de passe"
              id="motDePasse"
              type="password"
              placeholder="Minimum 8 caracteres"
              value={form.motDePasse}
              onChange={handleChange("motDePasse")}
            />
            <ChampTexte
              label="Confirmer le mot de passe"
              id="confirmerMotDePasse"
              type="password"
              placeholder="Repetez votre mot de passe"
              value={form.confirmerMotDePasse}
              onChange={handleChange("confirmerMotDePasse")}
            />
            <ChampTexte
              label="Ville"
              id="ville"
              placeholder="Votre ville"
              value={form.ville}
              onChange={handleChange("ville")}
            />
            {role === "client" && (
              <ChampTexte
                label="Telephone"
                id="telephone"
                type="tel"
                placeholder="+212 6XX XXX XXX"
                value={form.telephone}
                onChange={handleChange("telephone")}
                required={false}
              />
            )}
            {role === "artisan" && (
              <div className="flex flex-col gap-5 pt-4 border-t border-sable-fonce">
                <span className="text-xs font-semibold text-encre/40 uppercase tracking-widest">
                  Informations artisan
                </span>
                <ChampTexte
                  label="Telephone"
                  id="telephone"
                  type="tel"
                  placeholder="+212 6XX XXX XXX"
                  value={form.telephone}
                  onChange={handleChange("telephone")}
                />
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
                />
                <ChampTextarea
                  label="Biographie courte"
                  id="bio"
                  placeholder="Decrivez votre savoir-faire..."
                  value={form.bio}
                  onChange={handleChange("bio")}
                  max={300}
                />
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.conditions}
                    onChange={handleChange("conditions")}
                    className="mt-0.5 w-4 h-4 accent-terre cursor-pointer"
                  />
                  <span className="text-sm text-encre/60 leading-relaxed">
                    J accepte les conditions d utilisation et la politique de
                    confidentialite
                  </span>
                </label>
              </div>
            )}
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
              {chargement
                ? "Inscription en cours..."
                : role === "artisan"
                  ? "Creer ma boutique"
                  : "Creer mon compte"}
            </button>
          </form>
          <p className="text-center text-sm text-encre/40">
            Deja un compte ?{" "}
            <Link
              to="/connexion"
              className="text-terre font-medium hover:underline"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default InscriptionPage;
