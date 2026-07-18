import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import CreateTripPage from "./pages/CreateTripPage";
import AIProcessingPage from "./pages/AIProcessingPage";
import TravelRecommendationPage from "./pages/TravelRecommendationPage";

// Placeholders for unfinished pages
const SavedTripsPage = () => <div className="p-xl text-center">Saved Trips</div>;
const ProfilePage = () => <div className="p-xl text-center">Profile</div>;
const AboutPage = () => <div className="p-xl text-center">About</div>;
const NotFoundPage = () => <div className="p-xl text-center">404 - Not Found</div>;

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-surface">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/create" element={<CreateTripPage />} />
          <Route path="/processing" element={<AIProcessingPage />} />
          <Route path="/recommendations" element={<TravelRecommendationPage />} />
          <Route path="/recommendation" element={<TravelRecommendationPage />} />
          <Route path="/saved-trips" element={<SavedTripsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
