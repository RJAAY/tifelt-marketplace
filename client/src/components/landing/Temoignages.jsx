const temoignages = [
  {
    id: 1,
    nom: "Sophie Marchand",
    ville: "Paris, France",
    note: 5,
    initiales: "SM",
    couleur: "#C1542D",
    texte:
      "J ai commande un tapis Beni Ourain pour mon salon et je suis absolument ravie. La qualite est exceptionnelle et l artisan m a tenu informee a chaque etape. Une experience unique et authentique.",
    produit: "Tapis Beni Ourain",
  },
  {
    id: 2,
    nom: "Karim Benali",
    ville: "Montreal, Canada",
    note: 5,
    initiales: "KB",
    couleur: "#2E4374",
    texte:
      "J ai participe a une enchere pour un kilim rare et remporte la mise. Le processus etait transparent et securise. Le tapis est arrive parfaitement emballe. Je recommande vivement TIFELT.",
    produit: "Kilim Tribal",
  },
  {
    id: 3,
    nom: "Elena Rossi",
    ville: "Milan, Italie",
    note: 5,
    initiales: "ER",
    couleur: "#4A7B6F",
    texte:
      "Ce que j adore avec TIFELT c est le contact direct avec l artisan. Hassan m a explique chaque detail de la fabrication de mon tapis. On sent l authenticite et la passion derriere chaque piece.",
    produit: "Tapis Azilal",
  },
  {
    id: 4,
    nom: "Ahmed Al-Rashid",
    ville: "Dubai, EAU",
    note: 5,
    initiales: "AA",
    couleur: "#8B5E3C",
    texte:
      "J ai achete plusieurs tapis pour ma villa et chaque piece est une oeuvre d art. La plateforme est simple a utiliser et le service client est excellent. TIFELT est ma reference pour l artisanat marocain.",
    produit: "Collection Taznakht",
  },
];

function CarteTemoignage({ temoignage }) {
  return (
    <div className="flex flex-col gap-5 p-6 rounded-2xl bg-sable border border-sable-fonce">
      {/* Etoiles */}
      <div className="flex gap-1">
        {Array.from({ length: temoignage.note }).map((_, i) => (
          <span key={i} className="text-terre text-sm">
            ★
          </span>
        ))}
      </div>

      {/* Texte */}
      <p className="text-encre/70 text-sm leading-relaxed flex-1">
        &ldquo;{temoignage.texte}&rdquo;
      </p>

      {/* Tag produit */}
      <span className="text-xs text-terre/80 font-medium bg-terre/8 px-3 py-1 rounded-full self-start">
        {temoignage.produit}
      </span>

      {/* Auteur */}
      <div className="flex items-center gap-3 pt-2 border-t border-sable-fonce">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-sable text-xs font-display font-bold shrink-0"
          style={{ backgroundColor: temoignage.couleur }}
        >
          {temoignage.initiales}
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-encre">
            {temoignage.nom}
          </span>
          <span className="text-xs text-encre/40">{temoignage.ville}</span>
        </div>
      </div>
    </div>
  );
}

function Temoignages() {
  return (
    <section id="temoignages" className="py-24 px-6 bg-sable-fonce/30">
      <div className="max-w-6xl mx-auto flex flex-col gap-12">
        {/* En-tete */}
        <div className="flex flex-col gap-4 max-w-xl">
          <span className="text-sm font-medium text-terre uppercase tracking-widest">
            Ils nous font confiance
          </span>
          <h2 className="font-display text-4xl font-bold text-encre leading-tight">
            Ce que disent nos clients
          </h2>
          <p className="text-encre/60 leading-relaxed">
            Des acheteurs du monde entier partagent leur experience avec TIFELT
            et les artisans de notre plateforme.
          </p>
        </div>

        {/* Grille temoignages */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {temoignages.map((temoignage) => (
            <CarteTemoignage key={temoignage.id} temoignage={temoignage} />
          ))}
        </div>

        {/* Note globale */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-8 border-t border-sable-fonce">
          <div className="flex flex-col items-center gap-1">
            <span className="font-display text-5xl font-bold text-terre">
              4.9
            </span>
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} className="text-terre">
                  ★
                </span>
              ))}
            </div>
            <span className="text-xs text-encre/40">Note moyenne</span>
          </div>
          <div className="hidden sm:block w-px h-16 bg-sable-fonce"></div>
          <div className="flex flex-col items-center gap-1">
            <span className="font-display text-5xl font-bold text-encre">
              +500
            </span>
            <span className="text-xs text-encre/40 text-center">
              Avis verifies
            </span>
          </div>
          <div className="hidden sm:block w-px h-16 bg-sable-fonce"></div>
          <div className="flex flex-col items-center gap-1">
            <span className="font-display text-5xl font-bold text-encre">
              38
            </span>
            <span className="text-xs text-encre/40 text-center">
              Pays livres
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Temoignages;
