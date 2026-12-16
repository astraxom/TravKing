import React, { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { TravkingProvider, useTravking } from './context/TravkingContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { AuthModal } from './components/common/AuthModal';
import { BookingCheckoutModal } from './components/common/BookingCheckoutModal';
import { HomePage } from './pages/HomePage';
import { TripPlannerPage } from './pages/TripPlannerPage';
import { DestinationsPage } from './pages/DestinationsPage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { HotelsPage } from './pages/HotelsPage';
import { HotelDetailPage } from './pages/HotelDetailPage';
import { TransportSearchPage } from './pages/TransportSearchPage';
import { TripCategoryPage } from './pages/TripCategoryPage';
import { MyTripsAndBookingsPage } from './pages/MyTripsAndBookingsPage';
import { ProfilePage, WishlistPage } from './pages/WishlistAndProfilePages';
import {
  InfoAndPartnerPage,
  TravelSupportPage,
} from './pages/SupportAndInfoPages';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

const ToastBanner: React.FC = () => {
  const { toastMessage } = useTravking();
  if (!toastMessage) return null;
  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#0e0904] text-[#f5f4f7] px-4 py-3 text-xs sm:text-sm font-medium shadow-lg border border-[#f7e6c4]/50"
    >
      {toastMessage}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <TravkingProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#0e0904] text-[#f5f4f7]">
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route
                path="/trip-planner"
                element={<TripPlannerPage step={1} />}
              />
              <Route
                path="/trip-planner/step-1"
                element={<TripPlannerPage step={1} />}
              />
              <Route
                path="/trip-planner/step-2"
                element={<TripPlannerPage step={2} />}
              />
              <Route
                path="/trip-planner/step-3"
                element={<TripPlannerPage step={3} />}
              />
              <Route
                path="/trip-planner/step-4"
                element={<TripPlannerPage step={4} />}
              />
              <Route path="/destinations" element={<DestinationsPage />} />
              <Route
                path="/destinations/:slug"
                element={<DestinationDetailPage />}
              />
              <Route path="/hotels" element={<HotelsPage />} />
              <Route path="/hotels/:id" element={<HotelDetailPage />} />
              <Route
                path="/flights"
                element={<Navigate to="/trip-planner/step-1" replace />}
              />
              <Route
                path="/trains"
                element={<TransportSearchPage mode="train" />}
              />
              <Route
                path="/buses"
                element={<TransportSearchPage mode="bus" />}
              />
              <Route
                path="/cabs"
                element={<TransportSearchPage mode="cab" />}
              />
              <Route
                path="/packages"
                element={<TransportSearchPage mode="packages" />}
              />
              <Route path="/trips/:category" element={<TripCategoryPage />} />
              <Route path="/my-trips" element={<MyTripsAndBookingsPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/support" element={<TravelSupportPage />} />
              <Route
                path="/about"
                element={<InfoAndPartnerPage page="about" />}
              />
              <Route
                path="/contact"
                element={<InfoAndPartnerPage page="contact" />}
              />
              <Route
                path="/partner"
                element={<InfoAndPartnerPage page="partner" />}
              />
              <Route
                path="/list-hotel"
                element={<InfoAndPartnerPage page="list_hotel" />}
              />
              <Route
                path="/privacy"
                element={<InfoAndPartnerPage page="privacy" />}
              />
              <Route
                path="/terms"
                element={<InfoAndPartnerPage page="terms" />}
              />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </div>
          <Footer />
        </div>
        <AuthModal />
        <BookingCheckoutModal />
        <ToastBanner />
      </BrowserRouter>
    </TravkingProvider>
  );
};

export default App;
