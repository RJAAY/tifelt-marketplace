import Navbar from "../components/Navbar";
import Hero from "../components/landing/Hero";
import CommentCaMarche from "../components/landing/CommentCaMarche";
import ProduitsPopulaires from "../components/landing/ProduitsPopulaires";
import EncheresEnCours from "../components/landing/EncheresEnCours";
import ArtisansEnAvant from "../components/landing/ArtisansEnAvant";
import Temoignages from "../components/landing/Temoignages";
import Rejoindre from "../components/landing/Rejoindre";
import Footer from "../components/Footer";

function LandingPage() {
  return (
    <div>
      <Navbar />
      <main>
        <Hero />
        <CommentCaMarche />
        <ProduitsPopulaires />
        <EncheresEnCours />
        <ArtisansEnAvant />
        <Rejoindre />
        <Temoignages />
      </main>
      <Footer />
    </div>
  );
}

export default LandingPage;
