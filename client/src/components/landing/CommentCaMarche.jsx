function Etape({ numero, titre, description }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="w-12 h-12 rounded-full bg-terre/10 flex items-center justify-center shrink-0">
        <span className="font-display text-lg font-bold text-terre">
          {numero}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-xl font-bold text-encre">{titre}</h3>
        <p className="text-encre/60 text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function CommentCaMarche() {
  const etapes = [
    {
      numero: "01",
      titre: "Decouvrez le catalogue",
      description:
        "Parcourez des centaines de tapis authentiques crees par des artisans de toutes les regions du Maroc. Filtrez par style, region, matiere ou prix.",
    },
    {
      numero: "02",
      titre: "Contactez ou encherissez",
      description:
        "Commandez directement aupres de l'artisan, ou participez a une enchere en temps reel pour remporter une piece rare et unique.",
    },
    {
      numero: "03",
      titre: "Recevez votre tapis",
      description:
        "Votre commande est preparee par l'artisan et livree chez vous. Suivez chaque etape depuis votre espace personnel.",
    },
  ];

  return (
    <section id="comment-ca-marche" className="py-24 px-6 bg-sable-fonce/30">
      <div className="max-w-6xl mx-auto flex flex-col gap-14">
        {/* En-tete */}
        <div className="flex flex-col gap-4 max-w-xl">
          <span className="text-sm font-medium text-terre uppercase tracking-widest">
            Simple et transparent
          </span>
          <h2 className="font-display text-4xl font-bold text-encre leading-tight">
            Comment ca marche ?
          </h2>
          <p className="text-encre/60 leading-relaxed">
            De la decouverte a la livraison, TIFELT vous accompagne a chaque
            etape.
          </p>
        </div>

        {/* Etapes */}
        <div className="grid md:grid-cols-3 gap-10">
          {etapes.map((etape) => (
            <Etape
              key={etape.numero}
              numero={etape.numero}
              titre={etape.titre}
              description={etape.description}
            />
          ))}
        </div>

        {/* Separateur visuel entre etapes sur mobile */}
        <div className="hidden md:flex items-center justify-between max-w-2xl mx-auto w-full -mt-6">
          <div className="flex-1 h-px bg-sable-fonce"></div>
          <div className="w-2 h-2 rounded-full bg-terre mx-4"></div>
          <div className="flex-1 h-px bg-sable-fonce"></div>
          <div className="w-2 h-2 rounded-full bg-terre mx-4"></div>
          <div className="flex-1 h-px bg-sable-fonce"></div>
        </div>
      </div>
    </section>
  );
}

export default CommentCaMarche;
