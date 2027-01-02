import { useEffect, useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import axios from "axios";
import Lenis from "lenis";
import { Toaster } from "sonner";
import { HelmetProvider } from "react-helmet-async";
import { LanguageProvider } from "@/i18n";
import Seo from "@/components/Seo";
import { SEO } from "@/data/seo";
import { API } from "@/data/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import MobileCTA from "@/components/MobileCTA";
import ShipperReach from "@/components/ShipperReach";
import Home from "@/pages/Home";
import Services from "@/pages/Services";
import Safety from "@/pages/Safety";
import About from "@/pages/About";
import Quote from "@/pages/Quote";
import Contact from "@/pages/Contact";
import Careers from "@/pages/Careers";
import Terms from "@/pages/Terms";
import Privacy from "@/pages/Privacy";
import SafetyRules from "@/pages/SafetyRules";
import Training from "@/pages/Training";
import DriverVideos from "@/pages/DriverVideos";
import DriverPhotos from "@/pages/DriverPhotos";
import DriverEnvelope from "@/pages/DriverEnvelope";
import DriverExpenses from "@/pages/DriverExpenses";
import DriverApp from "@/pages/DriverApp";
import DriverScan from "@/pages/DriverScan";
import DriverHistoryPage from "@/pages/DriverHistoryPage";
import DriverAccount from "@/pages/DriverAccount";
import DriverTrips from "@/pages/DriverTrips";
import DriverConditions from "@/pages/DriverConditions";
import Dispatch from "@/pages/Dispatch";
import GuestSendHost from "@/components/GuestSendHost";
import RoleApply from "@/pages/RoleApply";
import Login from "@/pages/Login";
import Admin from "@/pages/Admin";
import PayInvoice from "@/pages/PayInvoice";
import PaymentResult from "@/pages/PaymentResult";
import AuthCallback from "@/components/AuthCallback";
import DriverInstallPrompt from "@/components/DriverInstallPrompt";
import DriverInstallHost from "@/components/DriverInstallHost";
import DriverAppTabs from "@/components/DriverAppTabs";
import DriverAppHeader from "@/components/DriverAppHeader";
import DriverOfflineBanner from "@/components/DriverOfflineBanner";
import DriverHome from "@/pages/DriverHome";
import Faq from "@/pages/Faq";
import CarrierPacketPage from "@/pages/CarrierPacketPage";
import Equipment from "@/pages/Equipment";
import Lanes from "@/pages/Lanes";
import { isDriverShellPath, isStandaloneDisplay } from "@/lib/pwa";

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
};

const RouteSeo = () => {
  const { pathname } = useLocation();
  const key = pathname === "/" ? "home" : pathname.replace("/", "");
  return <Seo {...(SEO[key] || SEO.home)} />;
};

const AppRoutes = () => {
  const location = useLocation();
  useEffect(() => {
    axios.post(`${API}/visit`, { path: location.pathname, lang: localStorage.getItem("mw-lang") || "en" }).catch(() => {});
  }, [location.pathname]);
  // OAuth callback: detect session_id synchronously during render (useLocation().hash is reactive) — prevents race conditions
  if (location.hash?.includes("session_id=")) {
    return <AuthCallback />;
  }
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/services" element={<Services />} />
      <Route path="/safety" element={<Safety />} />
      <Route path="/about" element={<About />} />
      <Route path="/quote" element={<Quote />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/faq" element={<Faq />} />
      <Route path="/carrier-packet" element={<CarrierPacketPage />} />
      <Route path="/equipment" element={<Equipment />} />
      <Route path="/lanes" element={<Lanes />} />
      <Route path="/careers" element={<Careers />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/safety-rules" element={<SafetyRules />} />
      <Route path="/training" element={<Training />} />
      <Route path="/driver/videos" element={<DriverVideos />} />
      <Route path="/driver/photos" element={<DriverPhotos />} />
      <Route path="/driver/envelope" element={<DriverEnvelope />} />
      <Route path="/driver/expenses" element={<DriverExpenses />} />
      <Route path="/driver/scan" element={<DriverScan />} />
      <Route path="/driver/history" element={<DriverHistoryPage />} />
      <Route path="/driver/account" element={<DriverAccount />} />
      <Route path="/driver/trips" element={<DriverTrips />} />
      <Route path="/driver/trips/:id" element={<DriverTrips />} />
      <Route path="/driver/conditions" element={<DriverConditions />} />
      <Route path="/dispatch" element={<Dispatch />} />
      <Route path="/driver" element={<DriverHome />} />
      <Route path="/driver-app" element={<DriverApp />} />
      <Route path="/careers/:role" element={<RoleApply />} />
      <Route path="/pay" element={<PayInvoice />} />
      <Route path="/payment/success" element={<PaymentResult />} />
      <Route path="/payment/cancel" element={<PaymentResult />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  );
};

function AppChrome() {
  const location = useLocation();
  const driverShell = isDriverShellPath(location.pathname);
  const [standalone] = useState(isStandaloneDisplay);
  const light = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;

  return (
          <div className={`App mw-grain min-h-screen text-slate-200 ${driverShell ? `driver-shell pb-28 ${light ? "driver-shell-light" : ""}` : `pb-36 md:pb-8 ${standalone ? "pb-40" : ""}`}`} data-testid="app-shell">
            {driverShell ? <DriverAppHeader /> : <Header />}
            {driverShell ? <DriverOfflineBanner /> : <ShipperReach compact />}
            <DriverInstallPrompt />
            <DriverInstallHost />
            <GuestSendHost />
            <main>
              <AppRoutes />
            </main>
            {driverShell ? null : <Footer />}
            <ChatWidget />
            {driverShell ? <DriverAppTabs /> : standalone ? <DriverAppTabs /> : <MobileCTA />}
            <Toaster theme="dark" position="top-center" richColors />
          </div>
  );
}

function App() {
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let frame;
    const raf = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  return (
    <HelmetProvider>
      <LanguageProvider>
        <BrowserRouter>
          <ScrollToTop />
          <RouteSeo />
          <AppChrome />
        </BrowserRouter>
      </LanguageProvider>
    </HelmetProvider>
  );
}

export default App;
