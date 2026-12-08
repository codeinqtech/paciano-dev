import { Routes, Route, Navigate } from "react-router-dom";
import HomePage from "@/pages/HomePage";
import ContactPage from "@/pages/ContactPage";
import IconLibrary from "@/components/common/icons/IconLibrary";
import AdminWhatsAppSettings from "@/admin/pages/contact/AdminWhatsAppSettings";


import AdminLayout from "@/admin/layouts/AdminLayout";
import AdminLogin from "@/admin/pages/AdminLogin";
import AdminForgotPassword from "@/admin/pages/AdminForgotPassword";
import Dashboard from "@/admin/pages/Dashboard";
import AdminProfile from "@/admin/pages/AdminProfile";
import AdminUsers from "@/admin/pages/AdminUsers";
import AdminContentSection from "@/admin/pages/AdminContentSection";
import AdminHomepage from "@/admin/pages/AdminHomepage";
import AdminNavbarMenus from "@/admin/pages/AdminNavbarMenus";
import AdminFooter from "@/admin/pages/AdminFooter";
import AdminContactUsSection from "@/admin/pages/contact/AdminContactUsSection";
import AdminGoogleReviews from "@/admin/pages/AdminGoogleReviews";
import { AdminAboutSitePage } from "@/admin/pages/about/AdminAboutSitePage";
import { AdminExperiencesPage } from "@/admin/pages/about/AdminExperiencesPage";
import { AdminStaysPage } from "@/admin/pages/stays/AdminStaysPage";
import { AdminDiningPage } from "@/admin/pages/dining/AdminDiningPage";
import { AdminEventsLandingPage } from "@/admin/pages/events/AdminEventsLandingPage";
import { AdminEventsCorporatePage } from "@/admin/pages/events/AdminEventsCorporatePage";
import { AdminEventsWeddingsPage } from "@/admin/pages/events/AdminEventsWeddingsPage";
import { AdminGalleryPage } from "@/admin/pages/gallery/AdminGalleryPage";
// import { AdminTandCGeneralTab } from "@/admin/pages/tandc/AdminTandCGeneralTab";

import AboutUsPage from "@/pages/AboutUsPage";
import StayPage from "@/pages/StayPage";
import EventsPage from "@/pages/EventsPage";
import EventCategoryPage from "@/pages/EventCategoryPage";
import GalleryPage from "@/pages/GalleryPage";
import PrivacyPolicyPage from "@/pages/PrivacyPolicyPage";
import TermsConditionsPage from "@/pages/TermsConditionsPage";
import AdminTermsAndCondition from "./admin/pages/tandc/AdminTermsAndCondition";
import DiningPage from "./pages/DiningPage";
import AdminPrivacyPolicy from "@/admin/pages/AdminPrivacyPolicy";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/stay" element={<StayPage />} />
      
      {/* Developer Tools */}
      <Route path="/dev/icon-library" element={<IconLibrary />} />
      <Route path="/about" element={<AboutUsPage />} />
      <Route path="events" element={<EventsPage />} />
      <Route path="events/corporate-events" element={<EventCategoryPage path="/events/corporate-events" />} />
      <Route path="events/weddings" element={<EventCategoryPage path="/events/weddings" />} />
      <Route path="gallery" element={<GalleryPage />} />
      <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="terms-conditions" element={<TermsConditionsPage />} />
      <Route path="dining" element={<DiningPage />} />
      

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="homepage" element={<AdminHomepage />} />
        <Route
          path="about"
          element={<Navigate to="/admin/about/page" replace />}
        />
        <Route path="about/page" element={<AdminAboutSitePage />} />
        <Route path="about/experiences" element={<AdminExperiencesPage />} />
        <Route
          path="about/story"
          element={<Navigate to="/admin/about/page" replace />}
        />
        <Route
          path="about/our-place"
          element={<Navigate to="/admin/about/page" replace />}
        />
        <Route
          path="experiences"
          element={<Navigate to="/admin/about/experiences" replace />}
        />
        <Route path="stays" element={<AdminStaysPage />} />
        <Route path="dining" element={<AdminDiningPage />} />
        <Route
          path="events"
          element={<Navigate to="/admin/events/page" replace />}
        />
        <Route path="events/page" element={<AdminEventsLandingPage />} />
        <Route path="events/corporate" element={<AdminEventsCorporatePage />} />
        <Route path="events/weddings" element={<AdminEventsWeddingsPage />} />
        <Route path="gallery" element={<AdminGalleryPage />} />
        <Route path="contact" element={<AdminContactUsSection />} />

        <Route path="tandc" element={<AdminTermsAndCondition />} />
        <Route path="privacy-policy" element={<AdminPrivacyPolicy />}
        />
          
        
        
        <Route
          path="whatsapp-settings"
          element={<AdminWhatsAppSettings />}
        />

        <Route path="stay" element={<AdminContentSection menuId="stay" />} />


        <Route path="stay" element={<AdminContentSection menuId="stay" />} />
        <Route path="navbar" element={<AdminNavbarMenus />} />
        <Route path="footer" element={<AdminFooter />} />
        <Route path="google-reviews" element={<AdminGoogleReviews />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
