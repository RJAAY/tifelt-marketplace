import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const valeurs = [
  {
    icone: "🤝",
    titre: "Commerce equitable",
    description:
      "Les artisans recoivent une part juste de chaque vente, sans intermediaires qui captent la valeur de leur travail.",
  },
  {
    icone: "🧵",
    titre: "Authenticite",
    description:
      "Chaque piece est verifiee et provient directement de l atelier de l artisan qui l a creee, avec son histoire.",
  },
  {
    icone: "🌍",
    titre: "Rayonnement international",
    description:
      "Nous connectons le savoir-faire marocain a des acheteurs du monde entier, sans frontiere geographique.",
  },
  {
    icone: "🔒",
    titre: "Confiance et transparence",
    description:
      "Profils verifies, avis authentiques et suivi de commande en temps reel pour une experience sereine.",
  },
];

const etapesHistoire = [
  {
    annee: "2024",
    titre: "Le constat",
    description:
      "Trop d artisans marocains talentueux restent invisibles, captes par des intermediaires qui ne leur laissent qu une fraction de la valeur de leur travail.",
  },
  {
    annee: "2024",
    titre: "La naissance de TIFELT",
    description:
      "TIFELT (tapis en amazigh) est creee pour offrir une plateforme directe entre artisans tisserands et acheteurs, sans intermediaire.",
  },
  {
    annee: "Aujourd hui",
    titre: "Une communaute grandissante",
    description:
      "Des artisans de toutes les regions du Maroc rejoignent la plateforme pour partager leur savoir-faire avec le monde.",
  },
];

function AProposPage() {
  return (
    <div className="min-h-screen bg-sable flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="py-20 px-6 bg-sable-fonce/30 border-b border-sable-fonce">
          <div className="max-w-4xl mx-auto flex flex-col gap-6 text-center items-center">
            <span className="text-sm font-medium text-terre uppercase tracking-widest">
              Notre mission
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-encre leading-tight">
              L artisanat marocain merite d etre vu, valorise et vendu
              equitablement
            </h1>
            <p className="text-encre/60 text-lg leading-relaxed max-w-2xl">
              TIFELT connecte directement les artisans tisserands marocains avec
              des acheteurs du monde entier, en supprimant les intermediaires
              qui captent l essentiel de la valeur.
            </p>
          </div>
        </section>

        {/* Histoire */}
        <section className="py-20 px-6">
          <div className="max-w-4xl mx-auto flex flex-col gap-12">
            <div className="flex flex-col gap-2 text-center">
              <span className="text-sm font-medium text-terre uppercase tracking-widest">
                Notre histoire
              </span>
              <h2 className="font-display text-3xl font-bold text-encre">
                Pourquoi TIFELT existe
              </h2>
            </div>

            <div className="flex flex-col gap-8">
              {etapesHistoire.map((etape, i) => (
                <div key={i} className="flex gap-6">
                  <div className="flex flex-col items-center shrink-0">
                    <div className="w-3 h-3 rounded-full bg-terre"></div>
                    {i < etapesHistoire.length - 1 && (
                      <div className="w-px flex-1 bg-sable-fonce mt-2"></div>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 pb-8">
                    <span className="text-xs font-medium text-terre uppercase tracking-wider">
                      {etape.annee}
                    </span>
                    <h3 className="font-display font-bold text-encre">
                      {etape.titre}
                    </h3>
                    <p className="text-sm text-encre/60 leading-relaxed">
                      {etape.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Valeurs */}
        <section className="py-20 px-6 bg-sable-fonce/30 border-y border-sable-fonce">
          <div className="max-w-6xl mx-auto flex flex-col gap-12">
            <div className="flex flex-col gap-2 text-center">
              <span className="text-sm font-medium text-terre uppercase tracking-widest">
                Nos valeurs
              </span>
              <h2 className="font-display text-3xl font-bold text-encre">
                Ce qui nous guide
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {valeurs.map((valeur) => (
                <div
                  key={valeur.titre}
                  className="flex flex-col gap-3 p-6 rounded-2xl bg-sable border border-sable-fonce"
                >
                  <span className="text-3xl">{valeur.icone}</span>
                  <h3 className="font-display font-bold text-encre text-sm">
                    {valeur.titre}
                  </h3>
                  <p className="text-xs text-encre/60 leading-relaxed">
                    {valeur.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Comment ca marche - rappel */}
        <section className="py-20 px-6">
          <div className="max-w-4xl mx-auto flex flex-col gap-10">
            <div className="flex flex-col gap-2 text-center">
              <span className="text-sm font-medium text-terre uppercase tracking-widest">
                Le processus
              </span>
              <h2 className="font-display text-3xl font-bold text-encre">
                Comment ca fonctionne
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  numero: "01",
                  titre: "L artisan cree",
                  description:
                    "Chaque artisan publie ses creations avec photos, histoire et techniques de fabrication.",
                },
                {
                  numero: "02",
                  titre: "Vous decouvrez",
                  description:
                    "Parcourez le catalogue, lisez l histoire de chaque piece et de son createur.",
                },
                {
                  numero: "03",
                  titre: "Connexion directe",
                  description:
                    "Achetez ou enracherissez directement, sans intermediaire qui capte la valeur.",
                },
              ].map((etape) => (
                <div key={etape.numero} className="flex flex-col gap-3">
                  <span className="font-display text-2xl font-bold text-terre/30">
                    {etape.numero}
                  </span>
                  <h3 className="font-display font-bold text-encre">
                    {etape.titre}
                  </h3>
                  <p className="text-sm text-encre/60 leading-relaxed">
                    {etape.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="py-20 px-6 bg-terre/5 border-t border-terre/10">
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-6 text-center">
            <h2 className="font-display text-3xl font-bold text-encre">
              Rejoignez l aventure TIFELT
            </h2>
            <p className="text-encre/60">
              Que vous soyez artisan ou amateur d artisanat authentique, votre
              place est ici.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/inscription?role=artisan"
                className="bg-terre text-sable font-medium px-6 py-3 rounded-full hover:bg-terre/90 transition-colors text-sm"
              >
                Devenir artisan partenaire
              </Link>
              <Link
                to="/catalogue"
                className="border border-encre/20 text-encre font-medium px-6 py-3 rounded-full hover:border-terre hover:text-terre transition-colors text-sm"
              >
                Explorer le catalogue
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default AProposPage;
