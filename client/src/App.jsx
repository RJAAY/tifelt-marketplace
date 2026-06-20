import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import InscriptionPage from "./pages/InscriptionPage";
import ConnexionPage from "./pages/ConnexionPage";
import CataloguePage from "./pages/CataloguePage";
import ProduitDetailPage from "./pages/ProduitDetailPage";
import PanierPage from "./pages/PanierPage";
import CheckoutPage from "./pages/CheckoutPage";
import MesCommandesPage from "./pages/MesCommandesPage";
import CommandeDetailPage from "./pages/CommandeDetailPage";
import DashboardClient from "./pages/dashboard/DashboardClient";
import DashboardArtisan from "./pages/dashboard/DashboardArtisan";
import DashboardAdmin from "./pages/dashboard/DashboardAdmin";
import NouveauProduitPage from "./pages/dashboard/NouveauProduitPage";
import ModifierProfilPage from "./pages/dashboard/ModifierProfilPage";
import EncheresPage from "./pages/EncheresPage";
import EnchereDetailPage from "./pages/EnchereDetailPage";
import NouvelleEncherePage from "./pages/dashboard/NouvelleEncherePage";
import AProposPage from "./pages/AProposPage";
import ArtisanProfilPage from "./pages/ArtisanProfilPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/catalogue" element={<CataloguePage />} />
      <Route path="/produits/:id" element={<ProduitDetailPage />} />
      <Route path="/inscription" element={<InscriptionPage />} />
      <Route path="/connexion" element={<ConnexionPage />} />
      <Route path="/panier" element={<PanierPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/commandes" element={<MesCommandesPage />} />
      <Route path="/commandes/:id" element={<CommandeDetailPage />} />
      <Route path="/dashboard" element={<DashboardClient />} />
      <Route path="/dashboard/artisan" element={<DashboardArtisan />} />
      <Route path="/dashboard/admin" element={<DashboardAdmin />} />
      <Route
        path="/dashboard/artisan/nouveau-produit"
        element={<NouveauProduitPage />}
      />
      <Route
        path="/dashboard/artisan/nouvelle-enchere"
        element={<NouvelleEncherePage />}
      />
      <Route path="/profil/modifier" element={<ModifierProfilPage />} />
      <Route path="/encheres" element={<EncheresPage />} />
      <Route path="/encheres/:id" element={<EnchereDetailPage />} />
      <Route path="/apropos" element={<AProposPage />} />
      <Route path="/artisans/:id" element={<ArtisanProfilPage />} />
      <Route path="/artisans/:id" element={<ArtisanProfilPage />} />
    </Routes>
  );
}

export default App;
