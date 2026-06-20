import { Link } from "react-router-dom";

function CarteRole({
  titre,
  description,
  avantages,
  lienHref,
  lienTexte,
  accent,
}) {
  return (
    <div
      className={`flex flex-col gap-6 p-8 rounded-3xl border-2 ${accent ? "border-terre bg-terre/5" : "border-sable-fonce bg-sable-fonce/40"}`}
    >
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-2xl font-bold text-encre">{titre}</h3>
        <p className="text-encre/60 text-sm leading-relaxed">{description}</p>
      </div>

      <ul className="flex flex-col gap-3">
        {avantages.map((item) => (
          <li
            key={item}
            className="flex items-start gap-3 text-sm text-encre/80"
          >
            <span className="mt-0.5 w-4 h-4 rounded-full bg-terre/20 text-terre flex items-center justify-center shrink-0 text-xs font-bold">
              ✓
            </span>
            {item}
          </li>
        ))}
      </ul>

      <Link
        to={lienHref}
        className={`mt-auto font-medium px-6 py-3 rounded-full text-center transition-colors ${accent ? "bg-terre text-sable hover:bg-terre/90" : "border border-encre/30 text-encre hover:border-terre hover:text-terre"}`}
      >
        {lienTexte}
      </Link>
    </div>
  );
}

function Rejoindre() {
  return (
    <section id="rejoindre" className="py-24 px-6 bg-sable">
      <div className="max-w-6xl mx-auto flex flex-col gap-14">
        {/* En-tete */}
        <div className="flex flex-col gap-4 max-w-xl">
          <span className="text-sm font-medium text-terre uppercase tracking-widest">
            Rejoindre la plateforme
          </span>
          <h2 className="font-display text-4xl font-bold text-encre leading-tight">
            Vous etes artisan ou client ?
          </h2>
          <p className="text-encre/60 leading-relaxed">
            TIFELT s&apos;adapte a votre profil. Choisissez votre espace et
            commencez en quelques minutes.
          </p>
        </div>

        {/* Cartes */}
        <div className="grid md:grid-cols-2 gap-6">
          <CarteRole
            titre="Je suis Artisan"
            description="Vendez vos creations directement aux acheteurs du monde entier, sans commission excessive."
            avantages={[
              "Creez votre boutique en ligne gratuitement",
              "Publiez vos tapis avec photos et descriptions",
              "Lancez des encheres pour vos pieces rares",
              "Gerez vos commandes depuis un tableau de bord",
              "Recevez des paiements securises",
            ]}
            lienHref="/inscription?role=artisan"
            lienTexte="Creer ma boutique"
            accent={true}
          />
          <CarteRole
            titre="Je suis Client"
            description="Decouvrez des pieces artisanales authentiques et commandez directement aupres des createurs."
            avantages={[
              "Acces a des tapis uniques et certifies",
              "Participez aux encheres en temps reel",
              "Echangez directement avec les artisans",
              "Suivi de commande en temps reel",
              "Paiement securise et garantie authenticite",
            ]}
            lienHref="/inscription?role=client"
            lienTexte="Creer mon compte"
            accent={false}
          />
        </div>

        {/* Lien connexion */}
        <p className="text-center text-sm text-encre/50">
          Deja inscrit ?{" "}
          <Link
            to="/connexion"
            className="text-terre font-medium hover:underline"
          >
            Connectez-vous ici
          </Link>
        </p>
      </div>
    </section>
  );
}

export default Rejoindre;
