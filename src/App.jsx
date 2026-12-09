import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Header from "./components/Header";
import { Footer, PageHeading } from "./components/UI";
import HomePage from "./pages/HomePage";
import ExplorePage from "./pages/ExplorePage";
import SubmitPage from "./pages/SubmitPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import PartsPage from "./pages/PartsPage";
import ShopsPage from "./pages/ShopsPage";
import AboutPage from "./pages/AboutPage";
export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Header />
      <main id="main-content" tabIndex="-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/submit" element={<SubmitPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/parts" element={<PartsPage />} />
          <Route path="/shops" element={<ShopsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="*"
            element={
              <div className="wrapper interior">
                <PageHeading kicker="404" title="Page not found">
                  This page is no longer in the garage.
                </PageHeading>
                <Link className="button primary" to="/">
                  Back to home
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}
