import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  ArrowRight,
  Cpu,
  Layers,
  Sparkles,
  Music,
  Check,
  CheckCircle2,
  X,
  Volume2,
  VolumeX,
  Wallet,
  Compass,
  ArrowUpRight,
  Disc,
  Mail,
  Smartphone,
  Info,
  QrCode,
  Gift,
  Heart,
  BookOpen
} from "lucide-react";
import OrganizerPortal from "./components/OrganizerPortal";
import GuestPortal from "./components/GuestPortal";
import DeveloperPortal from "./components/DeveloperPortal";
import DigitalStorefront from "./components/DigitalStorefront";
import { initialEvents, initialShots } from "./lib/mockDb";
import { EventLiveWall, PhotoShot } from "./types";

export default function App() {
  // Portal Navigation State
  const [activePortal, setActivePortal] = useState<'organizer' | 'guest' | 'developer' | null>(null);
  const [isPortalsMenuOpen, setIsPortalsMenuOpen] = useState(false);

  // Reactive Event Live Walls State
  const [events, setEvents] = useState<EventLiveWall[]>(() => {
    const saved = localStorage.getItem("sugarstack_events");
    return saved ? JSON.parse(saved) : initialEvents;
  });

  // Reactive Photo Shots State
  const [shots, setShots] = useState<PhotoShot[]>(() => {
    const saved = localStorage.getItem("sugarstack_shots");
    return saved ? JSON.parse(saved) : initialShots;
  });

  // Synchronize Events and Shots states with local persistence
  useEffect(() => {
    localStorage.setItem("sugarstack_events", JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem("sugarstack_shots", JSON.stringify(shots));
  }, [shots]);

  // Global App States
  const [activeSection, setActiveSection] = useState(0);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isWalletConnecting, setIsWalletConnecting] = useState(false);
  const [isPreOrderModalOpen, setIsPreOrderModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  
  // Pre-order form state
  const [selectedModel, setSelectedModel] = useState("AURA One Premium");
  const [selectedFinish, setSelectedFinish] = useState("Cosmic Matte Black");
  const [reservationName, setReservationName] = useState("");
  const [reservationEmail, setReservationEmail] = useState("");
  const [reservationSuccess, setReservationSuccess] = useState(false);
  const [reservedId, setReservedId] = useState("");

  // Playback State (Section 2 - App)
  const [isPlayingTrack, setIsPlayingTrack] = useState(true);
  const [trackProgress, setTrackProgress] = useState(84); // starting at 1m24s out of 3m40s (total 220s)
  
  // Design Playback State (Section 1 - Design)
  const [isDesignPlaying, setIsDesignPlaying] = useState(true);

  // Video Film Lightbox State (Section 0 - Hero)
  const [isFilmOpen, setIsFilmOpen] = useState(false);
  const [filmVisualizerOn, setFilmVisualizerOn] = useState(true);
  
  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);

  // FAQ state
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Login modal & role state
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loggedInUserRole, setLoggedInUserRole] = useState<string | null>(null);

  // Interactive pricing tier selection
  const [activePriceTier, setActivePriceTier] = useState(3); // default to Up to 50 guests (index 3)

  const pricingTiers = [
    { limit: "Up to 5 Guests", usd: "$0", rm: "Free", isFree: true, desc: "For tiny intimate groups to test AURA.", note: "No credit card required" },
    { limit: "Up to 10 Guests", usd: "$2.99", rm: "RM 13.00", isFree: false, desc: "Perfect for intimate double dates & small dinners.", note: "One-time purchase" },
    { limit: "Up to 25 Guests", usd: "$9.99", rm: "RM 45.00", isFree: false, desc: "Great for boutique birthday parties & social gatherings.", note: "One-time purchase" },
    { limit: "Up to 50 Guests", usd: "$19.99", rm: "RM 90.00", isFree: false, desc: "Designed for medium family reunions & celebrations.", note: "One-time purchase" },
    { limit: "Up to 100 Guests", usd: "$39.99", rm: "RM 180.00", isFree: false, desc: "The ultimate tier for wedding rehearsals & parties.", note: "One-time purchase" },
    { limit: "Up to 150 Guests", usd: "$59.99", rm: "RM 270.00", isFree: false, desc: "Ideal for corporate banquets & premium wedding receptions.", note: "One-time purchase" },
    { limit: "Up to 200 Guests", usd: "$79.99", rm: "RM 360.00", isFree: false, desc: "Built for luxury galas, dance sessions & grand weddings.", note: "One-time purchase" },
    { limit: "Unlimited Guests", usd: "$99.99", rm: "RM 450.00", isFree: false, desc: "Uncapped scaling for large music festivals & conventions.", note: "One-time purchase" }
  ];

  // Parallax Ref
  const heroContentRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Track progress increments when playing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlayingTrack) {
      interval = setInterval(() => {
        setTrackProgress((prev) => {
          if (prev >= 220) return 0; // reset loop
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlayingTrack]);

  // Handle Mouse Parallax on Hero Content
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (heroContentRef.current) {
        const { innerWidth, innerHeight } = window;
        const x = (e.clientX - innerWidth / 2) / (innerWidth / 2);
        const y = (e.clientY - innerHeight / 2) / (innerHeight / 2);
        
        // Gentle movement multiplier
        const px = x * 18;
        const py = y * 18;
        
        heroContentRef.current.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // Set up IntersectionObserver to detect which section is in view
  useEffect(() => {
    const sections = document.querySelectorAll("section[data-section-index]");
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.getAttribute("data-section-index") || "0", 10);
            setActiveSection(index);
            
            // Auto trigger animate class for scroll animation elements
            const animateElements = entry.target.querySelectorAll(".animate-on-scroll");
            animateElements.forEach((el) => {
              el.classList.add("animate");
            });
          }
        });
      },
      {
        threshold: 0.4, // triggered when 40% of the section is visible
        rootMargin: "-10% 0px -10% 0px"
      }
    );

    sections.forEach((sec) => observer.observe(sec));

    return () => {
      sections.forEach((sec) => observer.unobserve(sec));
    };
  }, []);

  // Format track time
  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  // Scroll to section manually
  const scrollToSection = (index: number) => {
    const element = document.querySelector(`section[data-section-index="${index}"]`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Connect Web3 Wallet simulated action
  const handleConnectWallet = (walletType: string) => {
    setIsWalletConnecting(true);
    setTimeout(() => {
      setIsWalletConnecting(false);
      setIsWalletModalOpen(false);
      setWalletAddress("0x71C4...AURA8");
    }, 1800);
  };

  // Submit Pre-Order reservation
  const handleReserveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservationName || !reservationEmail) return;
    
    const randomId = "AUR-2026-" + Math.floor(10000 + Math.random() * 90000);
    setReservedId(randomId);
    setReservationSuccess(true);
  };

  // Reset pre-order modal
  const closePreOrder = () => {
    setIsPreOrderModalOpen(false);
    setReservationSuccess(false);
    setReservationName("");
    setReservationEmail("");
  };

  // Submit newsletter signup
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setNewsletterSubmitted(true);
    setTimeout(() => {
      setNewsletterEmail("");
    }, 4000);
  };

  return (
    <div className="relative bg-[#050505] text-[#f5f5f7] font-sans selection:bg-indigo-500/30 selection:text-white min-h-screen lg:h-screen lg:overflow-hidden">
      
      {/* Portals Overlay Mounts */}
      {activePortal === "organizer" && (
        <div className="fixed inset-0 z-[100] bg-[#070708] overflow-y-auto">
          <OrganizerPortal 
            onClose={() => setActivePortal(null)} 
            eventsList={events}
            onEventCreated={(evt) => setEvents([evt, ...events])}
            onDeleteEvent={(id) => setEvents(events.filter(e => e.id !== id))}
          />
        </div>
      )}

      {activePortal === "guest" && (
        <div className="fixed inset-0 z-[100] bg-[#070708] overflow-y-auto">
          <GuestPortal 
            onClose={() => setActivePortal(null)} 
            eventsList={events}
            shotsList={shots}
            onAddShot={(sht) => setShots([sht, ...shots])}
          />
        </div>
      )}

      {activePortal === "developer" && (
        <div className="fixed inset-0 z-[100] bg-[#070708] overflow-y-auto">
          <DeveloperPortal 
            onClose={() => setActivePortal(null)} 
            eventsList={events}
            shotsList={shots}
            onDeleteEvent={(id) => setEvents(events.filter(e => e.id !== id))}
            onDeleteShot={(id) => setShots(shots.filter(s => s.id !== id))}
            onInjectMockData={() => {
              const extraEvent: EventLiveWall = {
                id: "EVT-999",
                name: "Penang Heritage Street Walk 2026",
                coverPhoto: "https://images.unsplash.com/photo-1493612276216-ee3925520721?w=800&auto=format&fit=crop&q=80",
                revealDate: "2026-07-22",
                revealTimeType: "during",
                cameraStyle: "Chrome",
                packageTier: "Unlimited Guests (RM 450.00)",
                allowGuestPreView: true,
                qrCodeUrl: "https://thesugarstack.com/join/EVT-999/qr",
                shortLink: "thesugarstack.com/join/EVT-999",
                organizerEmail: "penang.heritage@gmail.com",
                createdAt: new Date().toISOString()
              };
              const extraShot: PhotoShot = {
                id: "SHT-999",
                eventId: "EVT-999",
                guestName: "Darren",
                photoUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80",
                caption: "Heritage street light is magical in Penang!",
                filterApplied: "Chrome",
                createdAt: new Date().toISOString()
              };
              setEvents(prev => [extraEvent, ...prev]);
              setShots(prev => [extraShot, ...prev]);
              console.log("Injected Penang Heritage Street Walk Live Wall and dynamic guest snapshots into God Mode!");
            }}
          />
        </div>
      )}

      {/* ----------------- FIXED HEADER ----------------- */}
      <header className="fixed top-0 left-0 right-0 z-50 p-4 sm:p-6 pointer-events-none">
        <div className="max-w-7xl mx-auto flex justify-between items-center w-full pointer-events-auto bg-black/20 backdrop-blur-xl px-6 py-4 rounded-3xl border border-white/10 shadow-2xl">
          {/* Logo */}
          <div 
            onClick={() => scrollToSection(0)} 
            className="flex items-center gap-3 pointer-events-auto cursor-pointer group"
            id="aura-logo"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <div className="w-3 h-3 bg-white rounded-full"></div>
            </div>
            <span className="font-extrabold text-lg tracking-widest text-white group-hover:text-pink-400 transition-colors">SUGARSTACK</span>
          </div>

          {/* Centered Navigation */}
          <nav className="hidden xl:flex items-center justify-center gap-4 text-neutral-400">
            {[
              { label: "Use Cases", idx: 6 },
              { label: "Pricing", idx: 4 },
              { label: "Photobook", idx: 5 },
              { label: "FAQ", idx: 7 }
            ].map((item) => {
              const isActive = activeSection === item.idx;
              if (isActive) {
                return (
                  <button
                    key={item.idx}
                    onClick={() => scrollToSection(item.idx)}
                    className="shiny-cta text-xs px-1 py-1 scale-105 transition-transform shadow-[0_0_20px_rgba(236,72,153,0.4)]"
                  >
                    <span className="shiny-cta-inner !py-1.5 !px-4 uppercase tracking-widest text-[9px] font-extrabold text-pink-400">
                      {item.label}
                    </span>
                  </button>
                );
              } else {
                return (
                  <button
                    key={item.idx}
                    onClick={() => scrollToSection(item.idx)}
                    className="border border-white/10 bg-neutral-900/60 hover:border-pink-500/30 hover:bg-neutral-900/90 rounded-full transition-all duration-300 text-xs px-1 py-1 hover:scale-105"
                  >
                    <span className="block !py-1.5 !px-4 uppercase tracking-widest text-[9px] font-bold text-neutral-400 hover:text-white transition-colors">
                      {item.label}
                    </span>
                  </button>
                );
              }
            })}
          </nav>

          {/* Action CTA */}
          <div className="flex items-center gap-4 pointer-events-auto">
            <button
              onClick={() => setActivePortal("organizer")}
              className="shiny-cta text-xs px-1 py-1 hover:scale-105 transition-transform"
            >
              <span className="shiny-cta-inner !py-1.5 !px-4 uppercase tracking-widest text-[9px] font-bold">
                Get Started
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ----------------- FIXED SCROLL NAVIGATION DOTS ----------------- */}
      <div className="fixed right-6 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-4 items-center bg-black/30 backdrop-blur-md p-3 rounded-full border border-white/5">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
          const sectionLabels = ["Home", "Retro Filters", "App Demo", "Why Aura", "Pricing", "Photobook Promo", "Use Cases", "Footer"];
          return (
            <button
              key={index}
              onClick={() => scrollToSection(index)}
              className="group relative flex items-center justify-center w-4 h-4"
              title={sectionLabels[index]}
            >
              {/* Dot Track */}
              <span 
                className={`rounded-full transition-all duration-500 ${
                  activeSection === index 
                    ? "w-2 h-8 bg-gradient-to-b from-indigo-400 to-purple-500" 
                    : "w-2.5 h-2.5 bg-neutral-600 hover:bg-neutral-300 group-hover:scale-125"
                }`}
              />
              {/* Label Hover Bubble */}
              <span className="absolute right-8 px-2.5 py-1 rounded-md bg-neutral-900 border border-white/10 text-[10px] tracking-wider uppercase text-neutral-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap">
                {sectionLabels[index]}
              </span>
            </button>
          );
        })}
      </div>

      {/* ----------------- FULL SCROLL WRAPPER ----------------- */}
      <div ref={scrollContainerRef} className="scroll-container no-scrollbar w-full h-auto lg:h-full">

        {/* ================= SECTION 0 - HERO ================= */}
        <section 
          data-section-index="0" 
          className="min-h-screen lg:h-screen lg:min-h-[600px] flex items-center relative overflow-hidden lg:snap-center py-20 lg:py-0"
        >
          {/* Background Image Layer */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-50 scale-105 transition-transform duration-1000"
            style={{
              backgroundImage: `url('https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/7762d37c-9e5c-470e-a613-764b5f8f7c48_1600w.webp')`
            }}
          />
          {/* Bottom-to-Top Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent z-10 pointer-events-none" />
          {/* Left-to-Right Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/95 via-transparent to-transparent z-10 pointer-events-none" />

          {/* Foreground Grid with Mouse Parallax Ref */}
          <div 
            ref={heroContentRef} 
            className="max-w-7xl mx-auto w-full px-6 md:px-12 z-20 flex flex-col justify-center h-full relative transition-transform duration-300 ease-out"
          >
            {/* New Release Badge with Ping Animation */}
            <div className="animate-on-scroll inline-flex items-center gap-3 px-4 py-1.5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full mb-6 w-fit">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-indigo-300">Disposable camera app for events</span>
            </div>

            {/* Title */}
            <h1 className="animate-on-scroll animate-delay-100 text-5xl md:text-8xl font-extrabold leading-[0.9] tracking-tight mb-6 text-white max-w-4xl">
              Every Angle. <br className="hidden md:inline" />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
                One Gallery.
              </span>
            </h1>

            {/* Description */}
            <p className="animate-on-scroll animate-delay-200 text-neutral-400 text-base md:text-lg max-w-xl font-light tracking-wide mb-10 leading-relaxed">
              Guests join via QR code, no download. They shoot with film-style filters, and the album stays sealed until the reveal you set.
            </p>

            {/* CTA Container */}
            <div className="animate-on-scroll animate-delay-300 flex flex-wrap gap-5 items-center">
              {/* Shiny CTA */}
              <button 
                onClick={() => setIsQrModalOpen(true)}
                className="shiny-cta hover:scale-105"
              >
                <div className="shiny-cta-inner">
                  <span className="tracking-wide uppercase text-xs font-bold">scan qr</span>
                  <ArrowRight className="w-4.5 h-4.5" />
                </div>
              </button>

              {/* Watch Film Button */}
              <button
                onClick={() => setIsFilmOpen(true)}
                className="flex items-center gap-3 font-semibold text-sm text-white/80 hover:text-indigo-400 transition-colors group"
              >
                <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center backdrop-blur-md bg-white/5 group-hover:border-indigo-500/50 group-hover:bg-indigo-500/10 transition-all">
                  <Play className="w-3.5 h-3.5 text-white group-hover:text-indigo-400 transition-colors fill-current ml-0.5" />
                </div>
                <span>Watch Film</span>
              </button>
            </div>
          </div>
        </section>


        {/* ================= SECTION 2 - DESIGN (VIBE) ================= */}
        <section 
          data-section-index="1" 
          className="min-h-screen lg:h-screen lg:min-h-[600px] flex items-center relative overflow-hidden lg:snap-center bg-[#050505] py-20 lg:py-0"
        >
          <div className="max-w-7xl mx-auto w-full px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16 items-center">
            
            {/* Col 1 (Order-2/MD-1: Image col) */}
            <div className="order-2 md:order-1 md:col-span-6 animate-on-scroll">
              <div className="relative rounded-2xl overflow-hidden group border border-white/5 shadow-2xl">
                {/* Grayscale image that blooms on hover */}
                <img 
                  src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/917d6f93-fb36-439a-8c48-884b67b35381_1600w.jpg" 
                  alt="AURA Premium Headphone Design Detail" 
                  className="w-full h-[320px] sm:h-[400px] md:h-[520px] object-cover rounded-2xl transition-all duration-1000 ease-out filter grayscale hover:grayscale-0 scale-100 group-hover:scale-102 cursor-pointer"
                />

                {/* Bottom Card Overlay with Sound Bars */}
                <div className="absolute bottom-6 left-6 right-6 backdrop-blur-xl bg-black/50 border border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-xl">
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setIsDesignPlaying(!isDesignPlaying)}
                      className="w-10 h-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white hover:bg-indigo-500/20 hover:border-indigo-500/30 hover:text-indigo-300 transition-all"
                    >
                      {isDesignPlaying ? (
                        <Pause className="w-4.5 h-4.5 fill-white" />
                      ) : (
                        <Play className="w-4.5 h-4.5 fill-white ml-0.5" />
                      )}
                    </button>
                    <div>
                      <h4 className="text-xs font-semibold tracking-wider text-white">Film Grain Simulation</h4>
                      <p className="text-[10px] text-orange-400 font-mono tracking-wide">
                        {isDesignPlaying ? "PROCESSING KODAK GOLD PRESET" : "SIMULATOR PAUSED"}
                      </p>
                    </div>
                  </div>

                  {/* Pulsing Audio Waves */}
                  <div className="flex items-end gap-1 h-6 pr-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((bar) => (
                      <div 
                        key={bar} 
                        className="sound-bar"
                        style={{
                          animationPlayState: isDesignPlaying ? "running" : "paused",
                          height: !isDesignPlaying ? "4px" : undefined
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Col 2 (Design Text info) */}
            <div className="order-1 md:order-2 md:col-span-6 flex flex-col justify-center animate-on-scroll animate-delay-100">
              {/* Heading */}
              <div className="mb-6">
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-2 leading-tight">
                  Capture the Vibe.
                </h2>
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white/40 leading-tight">
                  Forget the Friction.
                </h2>
              </div>

              {/* Subtext */}
              <p className="text-neutral-400 text-sm sm:text-base md:text-lg mb-8 font-light leading-relaxed">
                AURA operates entirely within the guest's mobile browser. No heavy app installs, no accounts, and absolutely zero impact on their personal phone storage. Guests snap real, beautifully filtered moments, and everything syncs safely to your cloud dashboard.
              </p>

              {/* Premium Checklist */}
              <div className="space-y-4">
                {[
                  { title: "Pure Web Camera", desc: "No App Store download required. Works instantly." },
                  { title: "Instant Cloud Stream", desc: "Photos save straight to your gallery, leaving local storage free." },
                  { title: "Sealed Until Reveal", desc: "Keep anticipation alive. Reveal all photos at once on countdown." }
                ].map((item, index) => (
                  <div key={index} className="flex gap-3 items-start">
                    <div className="w-5 h-5 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="text-white text-sm font-semibold tracking-wide mr-2">{item.title}</span>
                      <span className="text-neutral-500 text-xs font-light">{item.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </section>


        {/* ================= SECTION 3 - TECHNOLOGY (APP) ================= */}
        <section 
          data-section-index="2" 
          className="min-h-screen lg:h-screen lg:min-h-[600px] flex items-center relative overflow-hidden lg:snap-center bg-[#050505] py-20 lg:py-0"
        >
          {/* Absolute Glow Overlay background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] rounded-full bg-indigo-500/10 blur-[130px] pointer-events-none" />

          <div className="max-w-7xl mx-auto w-full px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16 items-center z-10">
            
            {/* Col 1: Tech features list */}
            <div className="md:col-span-6 flex flex-col justify-center animate-on-scroll">
              <span className="text-[10px] tracking-[0.25em] font-semibold text-indigo-400 uppercase mb-3">Aura Engine</span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-6">
                Engineered for Perfect Event Chemistry.
              </h2>

              {/* 1px Mask border-gradient tech items */}
              <div className="space-y-4 max-w-xl">
                {[
                  {
                    icon: <Cpu className="w-5 h-5" />,
                    title: "Instant Web Camera",
                    desc: "No App Store, no logins. An elegant, zero-friction mobile browser camera that feels exactly like a classic film disposable."
                  },
                  {
                    icon: <Layers className="w-5 h-5" />,
                    title: "Vintage Film Emulation",
                    desc: "Instant film grain, high-latitude color presets, and warm analog flashes processed in real-time directly inside the web browser."
                  },
                  {
                    icon: <Sparkles className="w-5 h-5" />,
                    title: "Zero-Storage Pipeline",
                    desc: "Photos stream directly to the organizer's central cloud. Guests never run out of storage or have to manually transfer files."
                  }
                ].map((item, idx) => (
                  <div key={idx} className="border-gradient p-5 flex gap-4 items-start hover:bg-white/[0.02] transition-colors duration-300">
                    <div className="p-2.5 rounded-xl bg-neutral-900/80 border border-white/10 text-indigo-400 shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="text-white text-sm font-semibold tracking-wide mb-1">{item.title}</h4>
                      <p className="text-neutral-400 text-xs leading-relaxed font-light">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Col 2: Interactive Mobile Device Mockup */}
            <div className="md:col-span-6 flex justify-center items-center animate-on-scroll animate-delay-150 relative">
              {/* Immersive Theme Glow behind phone mockup */}
              <div className="absolute -inset-20 bg-indigo-500/20 blur-[120px] rounded-full pointer-events-none" />

              <div 
                className="relative w-[280px] h-[540px] md:w-[310px] md:h-[580px] rounded-[3rem] border-[8px] border-neutral-800 bg-[#121212] overflow-hidden shadow-2xl transform rotate-[-6deg] hover:rotate-0 transition-all duration-700 ease-out cursor-pointer group"
                title="AURA Camera (Hover to align)"
              >
                {/* Phone screen background */}
                <img 
                  src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/abe6309a-283e-40d6-9cb0-b1ccf86a9f2b_1600w.jpg" 
                  alt="AURA Camera Interactive Interface" 
                  className="w-full h-full object-cover group-hover:scale-103 transition-all duration-700"
                />

                {/* Top Notch bar */}
                <div className="absolute top-0 inset-x-0 h-7 bg-black flex justify-center items-center z-30">
                  <div className="w-24 h-4 bg-black rounded-b-xl border-x border-b border-neutral-800/20 flex justify-center items-center">
                    <div className="w-3 h-3 bg-neutral-900 rounded-full border border-neutral-800 flex items-center justify-center">
                      <div className="w-1 h-1 bg-indigo-500/60 rounded-full" />
                    </div>
                  </div>
                </div>

                {/* Absolute Glassmorphism Playback Controller Overlay */}
                <div className="absolute bottom-6 left-4 right-4 backdrop-blur-2xl bg-black/60 border border-white/10 rounded-2xl p-4 shadow-2xl z-20 hover:bg-black/70 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3.5">
                    <div className="w-10 h-10 rounded-lg bg-neutral-900 border border-white/15 flex items-center justify-center text-indigo-400 shrink-0 relative overflow-hidden">
                      <Disc className={`w-6 h-6 text-indigo-400 ${isPlayingTrack ? "animate-spin" : ""}`} style={{ animationDuration: "12s" }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-white truncate">Summer Wedding 2026</h4>
                      <p className="text-[9px] text-neutral-400 tracking-wide flex items-center gap-1.5 font-light">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse inline-block"></span>
                        Preset: Kodak Gold 400
                      </p>
                    </div>
                    {/* Tiny responsive mute/unmute visual indicator */}
                    <Volume2 className="w-3.5 h-3.5 text-neutral-400 hover:text-white" />
                  </div>

                  {/* Progress Timeline Slider */}
                  <div className="space-y-1 mb-3">
                    <div className="w-full h-1 bg-white/15 rounded-full relative overflow-hidden group">
                      <div 
                        className="h-full bg-indigo-500 rounded-full transition-all duration-1000 ease-linear"
                        style={{ width: `${(trackProgress / 220) * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[8px] font-mono text-neutral-500">
                      <span>Snaps: {Math.floor((trackProgress / 220) * 27)} / 27</span>
                      <span>1 Roll Limit</span>
                    </div>
                  </div>

                  {/* Interactive Button row */}
                  <div className="flex items-center justify-around">
                    <button 
                      onClick={() => setTrackProgress(Math.max(0, trackProgress - 15))}
                      className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-white/5 active:scale-90 transition-all text-[10px] uppercase tracking-widest font-mono"
                    >
                      rewind
                    </button>

                    <button 
                      onClick={() => setIsPlayingTrack(!isPlayingTrack)}
                      className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center hover:bg-indigo-300 hover:text-black hover:scale-105 active:scale-95 transition-all shadow-md"
                    >
                      {isPlayingTrack ? (
                        <span className="text-[9px] font-extrabold uppercase tracking-tighter">Snap</span>
                      ) : (
                        <span className="text-[9px] font-extrabold uppercase tracking-tighter text-indigo-500">Ready</span>
                      )}
                    </button>

                    <button 
                      onClick={() => setTrackProgress(Math.min(220, trackProgress + 15))}
                      className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-white/5 active:scale-90 transition-all text-[10px] uppercase tracking-widest font-mono"
                    >
                      wind roll
                    </button>
                  </div>
                </div>

              </div>

              {/* Immersive Neural Bass Floating Card overlay */}
              <div className="absolute top-10 -left-6 md:-left-12 bg-[#121212]/90 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-xl flex items-center gap-3 z-30 pointer-events-none transform rotate-[3deg] hover:rotate-0 transition-transform duration-300">
                <div className="flex items-end gap-1 h-6"> 
                  <div className="w-1 bg-indigo-500 h-4 rounded-full animate-pulse"></div>
                  <div className="w-1 bg-indigo-500 h-6 rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
                  <div className="w-1 bg-indigo-500 h-3 rounded-full animate-pulse" style={{ animationDelay: "0.1s" }}></div>
                  <div className="w-1 bg-indigo-500 h-5 rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] uppercase font-bold text-white/60 tracking-wider">Analog Grain</span>
                  <span className="text-xs font-bold text-white">Authentic Grain Engine</span>
                </div>
              </div>
            </div>

          </div>
        </section>


        {/* ================= SECTION 4 - FUTURE (WEB3) ================= */}
        <section 
          data-section-index="3" 
          className="min-h-screen lg:h-screen lg:min-h-[600px] flex items-center relative overflow-hidden lg:snap-center bg-[#050505] py-20 lg:py-0"
        >
          {/* Scaled bg image on group hover */}
          <div className="absolute inset-0 overflow-hidden group pointer-events-none">
            <img 
              src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/e5607922-3e3a-4da8-958a-13f3bb19c07c_1600w.jpg" 
              alt="Futuristic Soundscape Waveform representation" 
              className="w-full h-full object-cover opacity-25 scale-100 group-hover:scale-105 transition-all duration-1000 ease-out"
            />
            {/* Extreme fade overlay for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-[#050505]" />
          </div>

          <div className="relative max-w-3xl mx-auto text-center px-6 z-20 flex flex-col items-center justify-center h-full">
            {/* Gold Web3 Badge */}
            <div className="animate-on-scroll inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-400 font-semibold tracking-wider mb-6 backdrop-blur-xl">
              <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "12s" }} />
              <span className="uppercase tracking-widest font-black text-[9px]">Zero Storage Friction</span>
            </div>

            {/* Title */}
            <h2 className="animate-on-scroll animate-delay-100 text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
              Instant Cloud Stream
            </h2>

            {/* Description */}
            <p className="animate-on-scroll animate-delay-200 text-neutral-300 text-sm sm:text-base md:text-lg mb-10 font-light leading-relaxed max-w-2xl">
              Traditional photo sharing fails because guests hate downloading bulky app store downloads, running out of iCloud storage mid-event, or completing endless signups. AURA uploads snaps instantly to your event's cloud dashboard. Your guests' personal storage remains completely untouched, leaving them free to capture raw, authentic memories.
            </p>

            {/* Web3 Action Button */}
            <div className="animate-on-scroll animate-delay-300">
              <button
                onClick={() => setIsQrModalOpen(true)}
                className="shiny-cta hover:scale-105 animate-on-scroll animate-delay-200"
              >
                <div className="shiny-cta-inner">
                  <QrCode className="w-4.5 h-4.5 text-indigo-400" />
                  <span className="tracking-wide uppercase font-bold text-xs text-white">Simulate Guest QR Camera</span>
                </div>
              </button>
            </div>
          </div>
        </section>


        {/* ================= SECTION 5 - NEW PRICING PLANS ================= */}
        <section 
          data-section-index="4" 
          className="min-h-screen lg:h-screen lg:min-h-[650px] flex items-center relative overflow-hidden lg:snap-center bg-[#050505] py-20 lg:py-12"
        >
          {/* Subtle background glow */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-40 left-1/3 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px]" />
            <div className="absolute -bottom-40 right-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px]" />
          </div>

          <div className="relative max-w-4xl mx-auto px-6 z-20 flex flex-col justify-center items-center w-full text-center">
            <div className="space-y-3 max-w-2xl mx-auto mb-8">
              <span className="text-[10px] tracking-[0.2em] font-semibold text-indigo-400 uppercase">Frictionless Licensing</span>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-tight tracking-tight drop-shadow-sm">
                Choose Your <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent font-black drop-shadow-[0_0_30px_rgba(168,85,247,0.25)]">Guest Volume Tier</span>
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed">
                Simple one-time payment for your specific crowd size. No hidden subscription fees. All plans include lifetime high-res downloads, custom camera filters, and zero storage impact on guest devices.
              </p>
            </div>

            {/* Slider / Clickable Tabs for the 8 packages */}
            <div className="w-full max-w-3xl space-y-2 max-h-[340px] overflow-y-auto pr-2 custom-scrollbar grid grid-cols-2 sm:grid-cols-4 gap-3">
              {pricingTiers.map((tier, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePriceTier(idx)}
                  className={`p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between h-[90px] ${
                    activePriceTier === idx
                      ? "bg-indigo-500/10 border-indigo-500 shadow-md shadow-indigo-500/10"
                      : "bg-neutral-900/40 border-white/5 hover:border-white/10"
                  }`}
                >
                  <div className="flex justify-between items-start w-full">
                    <span className={`text-[11px] font-semibold tracking-wide ${activePriceTier === idx ? "text-indigo-300" : "text-neutral-300"}`}>
                      {tier.limit}
                    </span>
                    {activePriceTier === idx && (
                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping" />
                    )}
                  </div>
                  <div className="mt-2 flex flex-col">
                    <span className="text-sm font-bold text-white">{tier.rm}</span>
                    {!tier.isFree && (
                      <span className="text-[9px] text-neutral-500">({tier.usd})</span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Primary CTA button underneath the package selector */}
            <div className="mt-8 flex flex-col items-center gap-3 w-full max-w-md">
              <button
                onClick={() => {
                  setSelectedModel(`AURA ${pricingTiers[activePriceTier].limit}`);
                  setIsPreOrderModalOpen(true);
                }}
                className="w-full py-3 px-8 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold tracking-wider uppercase transition-all shadow-lg shadow-indigo-500/20 text-center"
              >
                Choose {pricingTiers[activePriceTier].limit} ({pricingTiers[activePriceTier].rm}) & Continue
              </button>
              <div className="text-[9px] font-mono text-neutral-500 tracking-wider uppercase text-center">
                {pricingTiers[activePriceTier].note} — {pricingTiers[activePriceTier].desc}
              </div>
            </div>
          </div>
        </section>


        {/* ================= SECTION 5B - DIGITAL STOREFRONT ================= */}
        <section 
          data-section-index="55" 
          className="min-h-screen lg:h-screen lg:min-h-[750px] flex items-center relative overflow-hidden lg:snap-center bg-[#050505] py-20 lg:py-6 lg:overflow-y-auto"
        >
          <div className="relative max-w-6xl mx-auto px-6 z-20 w-full">
            <DigitalStorefront 
              onSelectOption={(optionName) => {
                setSelectedModel(`Add-On: ${optionName}`);
                setIsPreOrderModalOpen(true);
              }} 
            />
          </div>
        </section>


        {/* ================= SECTION 6 - PHOTOBOOK PROMO ================= */}
        <section 
          data-section-index="5" 
          className="min-h-screen lg:h-screen lg:min-h-[600px] flex items-center relative overflow-hidden lg:snap-center bg-[#050505] py-20 lg:py-0"
        >
          {/* Scaled bg image on group hover */}
          <div className="absolute inset-0 overflow-hidden group pointer-events-none">
            <img 
              src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/7762d37c-9e5c-470e-a613-764b5f8f7c48_1600w.webp" 
              alt="Premium physical photobook keepsake layout background" 
              className="w-full h-full object-cover opacity-15 scale-100 group-hover:scale-105 transition-all duration-1000 ease-out"
            />
            {/* Extreme fade overlay for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/80 to-[#050505]" />
          </div>

          <div className="relative max-w-4xl mx-auto text-center px-6 z-20 flex flex-col items-center justify-center h-full">
            {/* Gold/Amber Badge */}
            <div className="animate-on-scroll inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400 font-semibold tracking-wider mb-6 backdrop-blur-xl">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-400" />
              <span className="uppercase tracking-widest font-black text-[9px]">EXCLUSIVE WAITLIST REWARD</span>
            </div>

            {/* Title */}
            <h2 className="animate-on-scroll animate-delay-100 text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
              Free Physical Photobook <br />
              <span className="bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 bg-clip-text text-transparent font-black">
                Delivered To Your Doorstep
              </span>
            </h2>

            {/* Bento Grid layout replacing standard text & simple statistics */}
            <div className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-2 mb-10 text-left">
              
              {/* Card 1: Offer Value */}
              <div className="border border-white/5 bg-neutral-900/60 backdrop-blur-xl p-5 rounded-2xl flex flex-col justify-between hover:border-amber-500/30 transition-all duration-300 relative group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 via-amber-500/0 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="z-10">
                  <div className="p-2.5 w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
                    <Gift className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] tracking-[0.15em] font-semibold text-neutral-500 uppercase block">Offer Value</span>
                  <div className="mt-1">
                    <span className="text-xl font-extrabold text-white font-mono">129 RM</span>
                    <span className="text-xs text-amber-400 font-bold ml-1.5 uppercase tracking-wide">Free</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-2 font-light leading-relaxed">
                    Custom printed hardcover physical photo book delivered directly to your doorhouse for free.
                  </p>
                </div>
              </div>

              {/* Card 2: Requirements */}
              <div className="border border-white/5 bg-neutral-900/60 backdrop-blur-xl p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-500/30 transition-all duration-300 relative group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 via-indigo-500/0 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="z-10">
                  <div className="p-2.5 w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] tracking-[0.15em] font-semibold text-neutral-500 uppercase block">Requirement</span>
                  <div className="mt-1">
                    <span className="text-xl font-extrabold text-white font-mono">450 RM</span>
                    <span className="text-[10px] text-neutral-400 font-light ml-1.5">Purchase Tier</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-2 font-light leading-relaxed">
                    Applies automatically as an exclusive waitlist gift upon selecting our Unlimited Guests package.
                  </p>
                </div>
              </div>

              {/* Card 3: Slot Available */}
              <div className="border border-white/5 bg-neutral-900/60 backdrop-blur-xl p-5 rounded-2xl flex flex-col justify-between hover:border-emerald-500/30 transition-all duration-300 relative group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 via-emerald-500/0 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="z-10">
                  <div className="p-2.5 w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] tracking-[0.15em] font-semibold text-neutral-500 uppercase block">Slot Available</span>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-xl font-extrabold text-white font-mono">14 / 100</span>
                    <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest animate-pulse">Left</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-2 font-light leading-relaxed">
                    Strictly capped at 100 early adopters to guarantee handcrafted binding quality and fast courier delivery.
                  </p>
                </div>
              </div>

              {/* Card 4: Social Impact */}
              <div className="border border-white/5 bg-neutral-900/60 backdrop-blur-xl p-5 rounded-2xl flex flex-col justify-between hover:border-pink-500/30 transition-all duration-300 relative group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-pink-500/0 via-pink-500/0 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="z-10">
                  <div className="p-2.5 w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center mb-4">
                    <Heart className="w-5 h-5 animate-pulse" />
                  </div>
                  <span className="text-[10px] tracking-[0.15em] font-semibold text-neutral-500 uppercase block">Social Impact</span>
                  <div className="mt-1">
                    <span className="text-xl font-extrabold text-white">2% Donated</span>
                    <span className="text-[10px] text-pink-400 font-semibold ml-1.5">To Person Needed</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-2 font-light leading-relaxed">
                    A percentage of every single license purchased directly supports families and individuals facing difficult circumstances.
                  </p>
                </div>
              </div>

            </div>

            {/* CTA Button */}
            <div className="animate-on-scroll animate-delay-300">
              <button
                onClick={() => {
                  setActivePriceTier(7); // select the Unlimited Guests tier
                  setSelectedModel("AURA Unlimited Guests");
                  setIsPreOrderModalOpen(true);
                }}
                className="shiny-cta hover:scale-105"
              >
                <div className="shiny-cta-inner">
                  <Sparkles className="w-4.5 h-4.5 text-amber-400" />
                  <span className="tracking-wide uppercase font-bold text-xs text-white">Join Waitlist & Secure 129 RM Photobook</span>
                </div>
              </button>
            </div>
          </div>
        </section>


        {/* ================= SECTION 6 - TESTIMONIALS (CLIENT SIGNALS) ================= */}
        <section 
          data-section-index="6" 
          className="min-h-screen lg:h-screen lg:min-h-[600px] flex items-center relative overflow-hidden lg:snap-center bg-[#030508] border-white/5 border-t py-20 lg:py-0"
          id="testimonials"
        >
          {/* Background */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.08),transparent_35%)]"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(96,165,250,0.06),transparent_24%)]"></div>
            <div className="absolute inset-0 opacity-[0.05]" style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)`,
              backgroundSize: '72px 72px'
            }} />
            <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[900px] h-[360px] bg-cyan-400/10 blur-[140px] rounded-full"></div>
          </div>

          <div className="z-10 max-w-[1400px] mr-auto ml-auto pr-6 pl-6 relative w-full animate-on-scroll">
            {/* Header */}
            <div className="max-w-3xl mx-auto text-center mb-8 md:mb-12">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-[11px] uppercase tracking-[0.24em] text-cyan-200/80 mb-3"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.9)]"></span>
                Host Stories
              </div>

              <h2 className="text-2xl md:text-5xl font-normal tracking-tight text-white mb-2.5">
                Loved by organizers capturing{" "}
                <span className="bg-gradient-to-r from-white via-sky-200 to-cyan-300 bg-clip-text text-transparent">authentic memories</span>
              </h2>

              <p className="text-slate-400 text-xs md:text-[13px] font-light leading-relaxed max-w-2xl mx-auto">
                Discover how couples, party hosts, and corporate organizers capture raw behind-the-scenes candids directly to a central cloud album.
              </p>
            </div>

            {/* Desktop wall */}
            <div className="hidden md:block testimonial-wall-stage"
              style={{
                maskImage: 'linear-gradient(180deg, transparent, black 15%, black 85%, transparent)',
                WebkitMaskImage: 'linear-gradient(180deg, transparent, black 15%, black 85%, transparent)'
              }}
            >
              <div
                className="testimonial-wall-3d grid grid-cols-2 lg:grid-cols-4 gap-4 overflow-hidden h-[460px] lg:h-[480px] gap-x-4 gap-y-4 items-start"
              >
                {/* Column 1 */}
                <div className="testimonial-wall-column relative h-full overflow-hidden">
                  <div className="testimonial-wall-track wall-up">
                    <article className="testimonial-wall-card h-[180px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/variants/7e5a48f3-c2f2-4588-8f22-259764a5d0fb/800w.png" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">AURA made our wedding photography so fun! Guests scanned a table card, took beautiful retro candids, and we got 400+ surprise film photos.</p>
                        <div className="testimonial-wall-name text-xs">Adrian Miller</div>
                        <div className="testimonial-wall-role text-[9px]">Groom, June Wedding</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[240px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/d5bad979-757c-4a50-a02f-e1b70af32c2c_800w.webp" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">As a gala coordinator, getting high-quality candid snaps of 300+ attendees without renting physical disposable cameras was an absolute game changer.</p>
                        <div className="testimonial-wall-name text-xs">Nina Duarte</div>
                        <div className="testimonial-wall-role text-[9px]">Event Director, Apex Group</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[210px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/18a4a3b5-e82c-475e-9be2-8960b80fb6a8_800w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">Guests loved that they could capture raw memories and help me gather great pictures without cluttering their personal phone storage.</p>
                        <div className="testimonial-wall-name text-xs">Marcus Chen</div>
                        <div className="testimonial-wall-role text-[9px]">30th Birthday Host</div>
                      </div>
                    </article>

                    {/* duplicate */}
                    <article className="testimonial-wall-card h-[180px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/ce5a380c-785b-4ec0-9cd9-486d09b03a12_800w.webp" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">AURA made our wedding photography so fun! Guests scanned a table card, took beautiful retro candids, and we got 400+ surprise film photos.</p>
                        <div className="testimonial-wall-name text-xs">Adrian Miller</div>
                        <div className="testimonial-wall-role text-[9px]">Groom, June Wedding</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[240px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/625b8e29-f18c-4bdd-916e-966a1e5909a5_800w.webp" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">As a gala coordinator, getting high-quality candid snaps of 300+ attendees without renting physical disposable cameras was an absolute game changer.</p>
                        <div className="testimonial-wall-name text-xs">Nina Duarte</div>
                        <div className="testimonial-wall-role text-[9px]">Event Director, Apex Group</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[210px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/5d55a6bf-f23c-48c2-8d71-e76bc0290c4e_800w.webp" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">Guests loved that they could capture raw memories and help me gather great pictures without cluttering their personal phone storage.</p>
                        <div className="testimonial-wall-name text-xs">Marcus Chen</div>
                        <div className="testimonial-wall-role text-[9px]">30th Birthday Host</div>
                      </div>
                    </article>
                  </div>
                </div>

                {/* Column 2 */}
                <div className="testimonial-wall-column relative h-full overflow-hidden">
                  <div className="testimonial-wall-track wall-down">
                    <article className="testimonial-wall-card h-[220px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/35d9814c-db55-45ef-94e8-d1c084c689da_800w.webp" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">We printed QR cards for tables. Guests captured gorgeous retro snaps all night. Absolute highlight of our retirement celebration.</p>
                        <div className="testimonial-wall-name text-xs">Elena Rostova</div>
                        <div className="testimonial-wall-role text-[9px]">Retirement Party Host</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[160px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/b202409f-816e-4451-8ac9-bd0b04439d1b_800w.webp" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">The best part? No heavy app installs. Just open camera, point and snap. It works on any modern browser seamlessly.</p>
                        <div className="testimonial-wall-name text-xs">David Althaus</div>
                        <div className="testimonial-wall-role text-[9px]">Tech Coordinator, DevFest</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[250px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/236b2702-7ee2-4ad6-84a1-1795f9fdb7c6_800w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">It saves thousands of dollars in disposable film and camera development costs, plus everything is collected in the cloud automatically!</p>
                        <div className="testimonial-wall-name text-xs">Sofia Laurent</div>
                        <div className="testimonial-wall-role text-[9px]">Family Reunion Organizer</div>
                      </div>
                    </article>

                    {/* duplicate */}
                    <article className="testimonial-wall-card h-[220px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/4a77e6b3-efc2-47ae-a304-9e97bf3ebee3_800w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">We printed QR cards for tables. Guests captured gorgeous retro snaps all night. Absolute highlight of our retirement celebration.</p>
                        <div className="testimonial-wall-name text-xs">Elena Rostova</div>
                        <div className="testimonial-wall-role text-[9px]">Retirement Party Host</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[160px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/39e15168-9f77-4837-9a4b-89c74b8bc38b_800w.webp" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">The best part? No heavy app installs. Just open camera, point and snap. It works on any modern browser seamlessly.</p>
                        <div className="testimonial-wall-name text-xs">David Althaus</div>
                        <div className="testimonial-wall-role text-[9px]">Tech Coordinator, DevFest</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[250px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/62ff4a44-3758-431b-8901-3a99c8c9a00c_1600w.webp" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">It saves thousands of dollars in disposable film and camera development costs, plus everything is collected in the cloud automatically!</p>
                        <div className="testimonial-wall-name text-xs">Sofia Laurent</div>
                        <div className="testimonial-wall-role text-[9px]">Family Reunion Organizer</div>
                      </div>
                    </article>
                  </div>
                </div>

                {/* Column 3 */}
                <div className="testimonial-wall-column relative h-full overflow-hidden">
                  <div className="testimonial-wall-track wall-up">
                    <article className="testimonial-wall-card h-[190px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/25df7579-09f7-4c8c-bb39-18a974a980d0_800w.webp" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">The countdown feature is pure magic. Keeping the album sealed until the next morning made the reveal feel like Christmas!</p>
                        <div className="testimonial-wall-name text-xs">Claire Morgan</div>
                        <div className="testimonial-wall-role text-[9px]">Bride, Estate Wedding</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[230px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/dea337d3-cbb6-43c3-b9ef-4edee697391d_800w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">We had 800 people at our music festival scanning the QR. AURA's cloud system handled all the high-resolution uploads instantly without a hitch.</p>
                        <div className="testimonial-wall-name text-xs">Julian Park</div>
                        <div className="testimonial-wall-role text-[9px]">Festival Coordinator</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[180px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/eae5dceb-fa80-4934-b110-86decb2f64ac_800w.webp" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">Our guests loved that they didn't have to download any buggy app store apps or compromise their privacy. Just immediate retro photography fun.</p>
                        <div className="testimonial-wall-name text-xs">Theo Ramirez</div>
                        <div className="testimonial-wall-role text-[9px]">Birthday Organizer</div>
                      </div>
                    </article>

                    {/* duplicate */}
                    <article className="testimonial-wall-card h-[190px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/21428aa7-0968-48fc-8d33-048fa6a25fd2_800w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">The countdown feature is pure magic. Keeping the album sealed until the next morning made the reveal feel like Christmas!</p>
                        <div className="testimonial-wall-name text-xs">Claire Morgan</div>
                        <div className="testimonial-wall-role text-[9px]">Bride, Estate Wedding</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[230px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/439a0ad0-c69f-44bb-bdb2-33b68ecd7341_800w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">We had 800 people at our music festival scanning the QR. AURA's cloud system handled all the high-resolution uploads instantly without a hitch.</p>
                        <div className="testimonial-wall-name text-xs">Julian Park</div>
                        <div className="testimonial-wall-role text-[9px]">Festival Coordinator</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[180px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/fc7c172c-5e3b-48a7-b126-f6d746772b2e_1600w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">Our guests loved that they didn't have to download any buggy app store apps or compromise their privacy. Just immediate retro photography fun.</p>
                        <div className="testimonial-wall-name text-xs">Theo Ramirez</div>
                        <div className="testimonial-wall-role text-[9px]">Birthday Organizer</div>
                      </div>
                    </article>
                  </div>
                </div>

                {/* Column 4 */}
                <div className="testimonial-wall-column relative h-full overflow-hidden">
                  <div className="testimonial-wall-track wall-down">
                    <article className="testimonial-wall-card h-[230px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/ea777f21-df8c-431d-956a-57390ff9e591_800w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">AURA was the perfect tool to gather candidate pictures. Our hired professional photographer was great, but the raw, unposed guest pictures were the real soul of the night.</p>
                        <div className="testimonial-wall-name text-xs">Amelia Voss</div>
                        <div className="testimonial-wall-role text-[9px]">Engagement Party Host</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[160px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/eca707cc-a5b7-439a-b4fd-247f6106c2e1_800w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">My guests had zero storage issues. They could snap away all evening without once having to delete old apps or videos. Truly a perfect architecture!</p>
                        <div className="testimonial-wall-name text-xs">Daniel Sato</div>
                        <div className="testimonial-wall-role text-[9px]">Tokyo Gala Organizer</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[210px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/5e1c1b8c-f44b-4a81-abaf-0241f388c8ff_800w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">The film grain filter has such a gorgeous warm vintage aesthetic. It turns standard smartphone snaps into cinematic works of art instantly.</p>
                        <div className="testimonial-wall-name text-xs">Lina Moreau</div>
                        <div className="testimonial-wall-role text-[9px]">Creative Director</div>
                      </div>
                    </article>

                    {/* duplicate */}
                    <article className="testimonial-wall-card h-[230px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/be34e0e0-bfda-49c7-b231-b353206dd7a2_1600w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">AURA was the perfect tool to gather candidate pictures. Our hired professional photographer was great, but the raw, unposed guest pictures were the real soul of the night.</p>
                        <div className="testimonial-wall-name text-xs">Amelia Voss</div>
                        <div className="testimonial-wall-role text-[9px]">Engagement Party Host</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[160px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/7a2dc7c2-23b6-422f-a823-9f6546bcaa1e_1600w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">My guests had zero storage issues. They could snap away all evening without once having to delete old apps or videos. Truly a perfect architecture!</p>
                        <div className="testimonial-wall-name text-xs">Daniel Sato</div>
                        <div className="testimonial-wall-role text-[9px]">Tokyo Gala Organizer</div>
                      </div>
                    </article>

                    <article className="testimonial-wall-card h-[210px]">
                      <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/6fcc9190-059e-4d8a-ad6b-7aba17a126fa_1600w.jpg" alt="" referrerPolicy="no-referrer" />
                      <div className="testimonial-wall-content">
                        <p className="testimonial-wall-quote text-[11px] leading-snug">The film grain filter has such a gorgeous warm vintage aesthetic. It turns standard smartphone snaps into cinematic works of art instantly.</p>
                        <div className="testimonial-wall-name text-xs">Lina Moreau</div>
                        <div className="testimonial-wall-role text-[9px]">Creative Director</div>
                      </div>
                    </article>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile */}
            <div className="md:hidden testimonial-wall-mobile-scroll">
              <div className="flex gap-4 w-max">
                <article className="testimonial-wall-card w-[260px] h-[320px] shrink-0">
                  <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/43c637c3-edbc-4479-b649-e83cbe83f6ed_3840w.jpg" alt="" referrerPolicy="no-referrer" />
                  <div className="testimonial-wall-content !opacity-100 !translate-y-0">
                    <p className="testimonial-wall-quote text-[11px]">AURA made our wedding photography so fun! Guests scanned a table card, took beautiful retro candids, and we got 400+ surprise film photos.</p>
                    <div className="testimonial-wall-name text-xs">Adrian Miller</div>
                    <div className="testimonial-wall-role text-[9px]">Groom, June Wedding</div>
                  </div>
                </article>

                <article className="testimonial-wall-card w-[260px] h-[320px] shrink-0">
                  <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/a89e1be2-35b4-4f2a-9623-cc571a632323_3840w.jpg" alt="" referrerPolicy="no-referrer" />
                  <div className="testimonial-wall-content !opacity-100 !translate-y-0">
                    <p className="testimonial-wall-quote text-[11px]">We printed QR cards for tables. Guests captured gorgeous retro snaps all night. Absolute highlight of our retirement celebration.</p>
                    <div className="testimonial-wall-name text-xs">Elena Rostova</div>
                    <div className="testimonial-wall-role text-[9px]">Retirement Party Host</div>
                  </div>
                </article>

                <article className="testimonial-wall-card w-[260px] h-[320px] shrink-0">
                  <img className="testimonial-wall-image object-cover w-full h-auto" src="https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/a91c1566-41b6-46c6-9605-e4fbe4ed2f39_3840w.jpg" alt="" referrerPolicy="no-referrer" />
                  <div className="testimonial-wall-content !opacity-100 !translate-y-0">
                    <p className="testimonial-wall-quote text-[11px]">QuantCore became the layer that connected predictive research with production-grade routing.</p>
                    <div className="testimonial-wall-name text-xs">Amelia Voss</div>
                    <div className="testimonial-wall-role text-[9px]">Research Operations</div>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>


        {/* ================= SECTION 7 - FOOTER & CTA ================= */}
        <section 
          data-section-index="7" 
          className="py-12 px-6 md:px-12 relative snap-start bg-[#050505]"
        >
          {/* Luxury Rounded Footer Card */}
          <footer className="relative w-full max-w-7xl mx-auto bg-neutral-950 border border-white/5 rounded-[2.5rem] p-8 md:p-12 overflow-hidden shadow-2xl mt-12">
            
            {/* Blurred background aesthetic circles */}
            <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-indigo-500/10 blur-[90px] pointer-events-none" />
            <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-purple-500/10 blur-[90px] pointer-events-none" />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-12 items-start z-10">
              
              {/* Col 1: Vision / Tagline */}
              <div className="lg:col-span-4 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center shadow-md shadow-indigo-500/10">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                  <span className="font-bold text-lg tracking-tighter text-white">AURA</span>
                </div>
                <p className="text-neutral-400 text-xs leading-relaxed max-w-xs font-light">
                  AURA turns standard event photography into a collaborative retro analog experience. Guests snap authentic moments seamlessly with zero storage friction.
                </p>
                <div className="text-[10px] text-indigo-400/80 font-semibold tracking-widest uppercase pt-2">
                  Interactive Event Photography
                </div>
              </div>

              {/* Col 2: Navigation grid */}
              <div className="lg:col-span-4 grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <h4 className="text-neutral-300 text-[10px] uppercase tracking-widest font-bold">Explore</h4>
                  <ul className="space-y-2 text-xs font-light text-neutral-400">
                    <li><button onClick={() => scrollToSection(0)} className="hover:text-white transition-colors">How It Works</button></li>
                    <li><button onClick={() => scrollToSection(1)} className="hover:text-white transition-colors">Retro Filters</button></li>
                    <li><button onClick={() => setIsPreOrderModalOpen(true)} className="hover:text-white transition-colors">Create Album</button></li>
                    <li><button onClick={() => scrollToSection(4)} className="hover:text-white transition-colors">Pricing</button></li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h4 className="text-neutral-300 text-[10px] uppercase tracking-widest font-bold">Benefits</h4>
                  <ul className="space-y-2 text-xs font-light text-neutral-400">
                    <li><button onClick={() => scrollToSection(2)} className="hover:text-white transition-colors">Zero Storage</button></li>
                    <li><button onClick={() => scrollToSection(3)} className="hover:text-white transition-colors">Guest Feed</button></li>
                    <li><button className="hover:text-white transition-colors">Host Control</button></li>
                    <li><button className="hover:text-white transition-colors">Privacy First</button></li>
                  </ul>
                </div>
              </div>

              {/* Col 3: Interactive Newsletter form */}
              <div className="lg:col-span-4 space-y-4">
                <h4 className="text-neutral-300 text-[10px] uppercase tracking-widest font-bold">Get Event Tips</h4>
                <p className="text-neutral-400 text-xs leading-relaxed font-light">
                  Receive creative table card layouts, vintage photo inspiration, and exclusive filter releases.
                </p>

                {newsletterSubmitted ? (
                  <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium animate-in fade-in duration-300">
                    You're in the loop! Get ready for beautiful, friction-free event memories.
                  </div>
                ) : (
                  <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                    <input 
                      type="email" 
                      placeholder="Enter email address" 
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      className="flex-1 px-4 py-2.5 rounded-full bg-neutral-900 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all font-light"
                    />
                    <button 
                      type="submit"
                      className="w-10 h-10 rounded-full bg-indigo-500 hover:bg-indigo-600 flex items-center justify-center text-white transition-colors shadow-lg shadow-indigo-500/25 active:scale-95"
                    >
                      <ArrowRight className="w-4.5 h-4.5" />
                    </button>
                  </form>
                )}
              </div>

            </div>

            {/* Immersive Theme Full-Width Bottom Footer Row */}
            <div className="flex flex-col sm:flex-row justify-between items-center text-[9px] sm:text-[10px] uppercase tracking-[0.3em] text-neutral-500 font-semibold pt-8 mt-8 border-t border-white/5 gap-4">
              <div>© 2026 Aura Technologies</div>
              <div className="flex gap-8">
                <span>Made for Weddings</span>
                <span>Parties & Festivals</span>
              </div>
            </div>
          </footer>
        </section>

      </div>

      {/* ======================================================= */}
      {/* ==================== INTERACTIVE MODALS ================== */}
      {/* ======================================================= */}

      {/* 1. PRE-ORDER RESERVATION MODAL */}
      {isPreOrderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-neutral-900 border border-white/10 rounded-2xl p-6 md:p-8 overflow-hidden shadow-2xl">
            {/* Glow backing */}
            <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex justify-between items-center mb-6 relative">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] font-black text-white">A</span>
                <h3 className="text-lg font-bold text-white tracking-wide">Join Waitlist & Save</h3>
              </div>
              <button 
                onClick={closePreOrder}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {reservationSuccess ? (
              /* Success Flow screen */
              <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-300">
                <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto text-xl font-bold">
                  ✓
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white">Joined Waitlist!</h4>
                  <p className="text-xs text-neutral-400 mt-1">Your retro disposable camera album is reserved. You've secured your printed picture book deal!</p>
                </div>

                {/* Ticket Receipt detail */}
                <div className="p-4 rounded-xl bg-neutral-950/60 border border-white/5 text-left space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">RESERVATION CODE:</span>
                    <span className="text-indigo-400 font-bold">{reservedId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">PACKAGE TIER:</span>
                    <span className="text-white">{selectedModel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">FILTER STYLE:</span>
                    <span className="text-white">{selectedFinish}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">HARDCOPY BOOK:</span>
                    <span className="text-amber-400 font-bold">SECURED (FREE)</span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-white/5">
                    <span className="text-neutral-500">STATUS:</span>
                    <span className="text-indigo-400">WAITLIST ACTIVE</span>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    closePreOrder();
                    setIsQrModalOpen(true);
                  }}
                  className="w-full py-3 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold text-xs tracking-wider uppercase transition-colors"
                >
                  View Guest QR Code
                </button>
              </div>
            ) : (
              /* Selection Form */
              <form onSubmit={handleReserveSubmit} className="space-y-5 relative">
                         {/* Model tier selection */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-wider font-bold text-neutral-400 block">Select Event Package</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { name: "AURA Lite (50 Guests)", price: "Free Trial" },
                      { name: "AURA Premium Event", price: "429 MYR" }
                    ].map((model) => (
                      <button
                        type="button"
                        key={model.name}
                        onClick={() => setSelectedModel(model.name)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          selectedModel === model.name 
                            ? "bg-indigo-500/10 border-indigo-500 text-white shadow-lg" 
                            : "bg-neutral-950/40 border-white/5 text-neutral-400 hover:border-white/10"
                        }`}
                      >
                        <div className="text-xs font-bold">{model.name}</div>
                        <div className="text-[10px] text-neutral-400 mt-1">{model.price}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedModel.includes("Premium") && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 font-light flex items-start gap-2.5 animate-in slide-in-from-top-2 duration-300">
                    <Sparkles className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                    <div>
                      <span className="font-semibold text-amber-400 block">Waitlist Bonus Secured!</span>
                      Includes free hardcopy printed picture book worth 149 MYR. Only 14 / 100 slots remaining.
                    </div>
                  </div>
                )}

                {/* Finish customization */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-wider font-bold text-neutral-400 block">Choose Retro Filter Style</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { name: "Retro Gold 400", color: "bg-yellow-600 border-yellow-500" },
                      { name: "Chrome Vintage", color: "bg-neutral-400 border-neutral-300" },
                      { name: "Classic Mono", color: "bg-zinc-800 border-zinc-700" }
                    ].map((fin) => (
                      <button
                        type="button"
                        key={fin.name}
                        onClick={() => setSelectedFinish(fin.name)}
                        className={`p-2 rounded-xl border text-center transition-all ${
                          selectedFinish === fin.name 
                            ? "bg-white/5 border-indigo-500 text-white font-semibold" 
                            : "bg-neutral-950/40 border-white/5 text-neutral-500 hover:border-white/10"
                        }`}
                      >
                        <div className={`w-3 h-3 rounded-full mx-auto mb-1 ${fin.color} border`} />
                        <div className="text-[9px] truncate">{fin.name.split(" ")[0]}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Personal Information inputs */}
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-bold text-neutral-400 block mb-1">Event or Host Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Sarah & Michael Wedding"
                      value={reservationName}
                      onChange={(e) => setReservationName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-bold text-neutral-400 block mb-1">Your Email</label>
                    <input 
                      type="email" 
                      required
                      placeholder="e.g. sarah@example.com"
                      value={reservationEmail}
                      onChange={(e) => setReservationEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Submit reservation */}
                <button 
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs tracking-wider uppercase transition-colors shadow-lg shadow-indigo-500/10 active:scale-98"
                >
                  Join Waitlist & Secure Offer
                </button>
                <div className="text-center text-[9px] text-neutral-500 tracking-wider uppercase">
                  LIMITED TO 100 EXCLUSIVE SLOTS • NO CREDIT CARD REQUIRED TODAY
                </div>
              </form>
            )}

          </div>
        </div>
      )}


      {/* 2. WEB3 WALLET SYNCHRONIZER MODAL */}
      {isWalletModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm bg-neutral-900 border border-white/10 rounded-2xl p-6 overflow-hidden shadow-2xl">
            {/* Gold light backing */}
            <div className="absolute top-0 left-0 w-32 h-32 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex justify-between items-center mb-6 relative">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-amber-400 animate-pulse" />
                <h3 className="text-md font-bold text-white tracking-wide">Sync Web3 Wallet</h3>
              </div>
              <button 
                onClick={() => setIsWalletModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isWalletConnecting ? (
              /* Loading Connecting Spinner */
              <div className="text-center py-8 space-y-4">
                <div className="w-12 h-12 rounded-full border-2 border-indigo-500/20 border-t-amber-400 animate-spin mx-auto" />
                <div>
                  <h4 className="text-xs font-semibold text-white uppercase tracking-widest">Co-signing Handshake</h4>
                  <p className="text-[10px] text-neutral-500 font-mono tracking-wide mt-1">ESTABLISHING CRYPTOGRAPHIC AUDIBLE SYNC...</p>
                </div>
              </div>
            ) : (
              /* Wallet selections list */
              <div className="space-y-4">
                <p className="text-neutral-400 text-xs font-light leading-relaxed">
                  Connect your decentralized key provider. This authorizes real-time royalty contract auditing and unlocks custom spatial presets.
                </p>

                <div className="space-y-2">
                  {[
                    { name: "MetaMask Keyport", desc: "Native Browser Extension" },
                    { name: "WalletConnect Portal", desc: "Mobile QR Handshake" },
                    { name: "Coinbase Decentralized", desc: "Secure Custody Engine" }
                  ].map((wallet) => (
                    <button
                      key={wallet.name}
                      onClick={() => handleConnectWallet(wallet.name)}
                      className="w-full p-3.5 rounded-xl bg-neutral-950/80 hover:bg-neutral-950/40 border border-white/5 hover:border-indigo-500/20 text-left flex items-center justify-between transition-all group"
                    >
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors">{wallet.name}</div>
                        <div className="text-[10px] text-neutral-500 font-light mt-0.5">{wallet.desc}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-neutral-600 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  ))}
                </div>

                <div className="text-center text-[9px] text-neutral-500 font-mono">
                  GAS-FREE CO-SIGN • WE WILL NEVER ASK FOR YOUR PRIVATE KEY
                </div>
              </div>
            )}

          </div>
        </div>
      )}


      {/* 3. Watch Film Audiophile Cinematic Lightbox */}
      {isFilmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl bg-neutral-950 border border-white/10 rounded-3xl overflow-hidden shadow-2xl p-6 md:p-8">
            
            {/* Header control */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                </span>
                <span className="text-[10px] uppercase tracking-widest font-mono text-neutral-400">Cinematic Presentation • AURA Atmos v4</span>
              </div>
              <button 
                onClick={() => setIsFilmOpen(false)}
                className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-colors"
                title="Close Cinema"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Immersive Audiophile Visualizer Screen */}
            <div className="relative w-full h-[300px] md:h-[480px] rounded-2xl bg-[#09090b] border border-white/5 flex flex-col justify-center items-center overflow-hidden group">
              {/* Spinning record/particle ambient background */}
              <div className="absolute inset-0 bg-radial-gradient from-indigo-500/10 via-transparent to-transparent opacity-60" />
              
              {/* Spinning Sound Ring visualization */}
              <div className="absolute w-[240px] h-[240px] md:w-[320px] md:h-[320px] rounded-full border border-white/5 flex items-center justify-center animate-spin" style={{ animationDuration: "35s" }}>
                <div className="absolute w-[200px] h-[200px] md:w-[280px] md:h-[280px] rounded-full border border-dashed border-indigo-500/20" />
                <div className="absolute w-2.5 h-2.5 rounded-full bg-indigo-400 -top-1" />
                <div className="absolute w-1.5 h-1.5 rounded-full bg-pink-400 -bottom-1" />
              </div>

              <div className="absolute w-[180px] h-[180px] md:w-[240px] md:h-[240px] rounded-full border border-white/10 flex items-center justify-center animate-spin" style={{ animationDuration: "18s", animationDirection: "reverse" }}>
                <div className="absolute w-2 h-2 rounded-full bg-purple-400 -left-1" />
              </div>

              {/* Central Core play state */}
              <div className="relative z-10 text-center space-y-4 px-6">
                <Disc className="w-16 h-16 text-white/90 mx-auto animate-pulse" />
                <div>
                  <h4 className="text-xl md:text-2xl font-bold text-white tracking-wide">Sound that Moves You</h4>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto mt-2 font-light">
                    An atmospheric 24-bit binaural journey capturing deep frequency synchronization and active sound isolation.
                  </p>
                </div>

                {/* Visualizer bars */}
                {filmVisualizerOn && (
                  <div className="flex gap-1.5 justify-center items-end h-8">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((bar) => (
                      <div 
                        key={bar}
                        className="w-1 bg-gradient-to-t from-indigo-500 to-purple-500 rounded-full"
                        style={{
                          height: `${Math.floor(10 + Math.random() * 22)}px`,
                          animation: `pulse-bar 1s ease-in-out infinite alternate`,
                          animationDelay: `${bar * 0.08}s`
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Cinema Controls bar */}
              <div className="absolute bottom-4 inset-x-4 bg-black/40 backdrop-blur-md p-3 rounded-xl flex justify-between items-center z-20">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setFilmVisualizerOn(!filmVisualizerOn)}
                    className="p-1.5 rounded-md bg-white/5 hover:bg-indigo-500/10 text-neutral-300 hover:text-indigo-400 text-[10px] font-mono tracking-wider transition-all"
                  >
                    {filmVisualizerOn ? "VISUALIZER: ON" : "VISUALIZER: OFF"}
                  </button>
                </div>

                <div className="text-[10px] text-neutral-400 font-mono flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  LPCM 24-BIT BINAURAL DIGITAL
                </div>
              </div>
            </div>

            {/* Audio configuration message */}
            <div className="mt-4 text-center text-xs text-neutral-400 font-light">
              💡 <span className="font-semibold text-white">Pro Tip:</span> Wear stereo headphones for the full 3D audio binaural simulation experience.
            </div>

          </div>
        </div>
      )}

      {/* 4. DISPOSABLE CAMERA EVENT QR CODE MODAL */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative w-full max-w-sm bg-neutral-900 border border-white/10 rounded-2xl p-6 overflow-hidden shadow-2xl text-center">
            <div className="absolute top-0 left-0 w-32 h-32 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

            <div className="flex justify-between items-center mb-6 relative">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-white tracking-wider uppercase">Scan to Join</h3>
              </div>
              <button 
                onClick={() => setIsQrModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white p-6 rounded-2xl w-fit mx-auto shadow-inner relative group cursor-pointer mb-6">
              <div className="absolute -inset-1 border border-indigo-500/30 rounded-3xl scale-105 pointer-events-none" />
              <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-indigo-500" />
              <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-indigo-500" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-indigo-500" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-indigo-500" />
              
              <svg className="w-48 h-48 text-neutral-900" viewBox="0 0 100 100" fill="currentColor">
                <path d="M0 0h28v28H0zm4 4h20v20H4zm4 4h12v12H8zM72 0h28v28H72zm4 4h20v20H76zm4 4h12v12H80zM0 72h28v28H0zm4 4h20v20H4zm4 4h12v12H8z" />
                <path d="M34 2h4v4h-4zm8 0h8v4h-8zm12 0h4v4h-4zm6 0h4v4h-4zm-30 8h4v4h-4zm8 0h4v4h-4zm12 0h4v12h-4zm16 0h4v4h-4zm-28 8h4v4h-4zm4 0h8v4h-8zm12 0h4v4h-4zm8 8h4v4h-4zm-20 0h8v4h-8zm24 0h4v4h-4z" />
                <path d="M34 34h4v4h-4zm12 0h4v8h-4zm8 0h4v4h-4zm12 0h12v4H66zm16 0h8v4h-8zm-46 8h8v4h-8zm12 0h4v4h-4zm8 0h8v4h-8zm16 0h4v4h-4zm-48 8h4v4h-4zm12 0h4v4h-4zm8 0h12v4H48zm16 0h8v4h-8zm12 0h4v4h-4zm-44 8h8v4h-8zm16 0h4v4h-4zm12 0h4v8h-4zm16 0h4v4h-4zm-48 8h4v4h-4zm16 0h12v4H32zm20 0h4v4h-4zm8 0h8v4h-8zm12 0h8v4h-8zm-56 8h12v4H20zm16 0h4v4h-4zm8 0h4v4h-4zm8 0h12v4H48zm16 0h4v4h-4zm-44 8h4v4h-4zm8 0h8v4h-8zm12 0h4v4h-4zm12 0h4v4h-4zm8 0h12v4H76z" />
                <circle cx="50" cy="50" r="4" className="fill-indigo-600 animate-pulse" />
              </svg>
            </div>

            <div className="space-y-4">
              <h4 className="text-white text-md font-bold tracking-wide">AURA One Event Gallery</h4>
              <p className="text-neutral-400 text-xs font-light leading-relaxed">
                Scan the QR code with your phone camera. No downloads, no sign-ups. Guests can shoot with unique retro-filters, and the album stays sealed until revealed.
              </p>
              
              <div className="p-3 bg-neutral-950/60 rounded-xl border border-white/5 flex items-center justify-between text-left">
                <div>
                  <div className="text-[10px] text-neutral-500 uppercase font-mono">Current Status</div>
                  <div className="text-xs font-bold text-indigo-400">Locked — Revealed in 12 hours</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-neutral-500 uppercase font-mono">Shared Album</div>
                  <div className="text-xs font-bold text-white">42 Guests Active</div>
                </div>
              </div>

              <div className="text-[9px] text-neutral-500 tracking-wider uppercase">
                Works on iOS & Android browsers
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. COBALT VAULT LOGIN MODAL */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm sm:max-w-md mr-auto ml-auto">
            {/* Shadowed card behind */}
            <div className="absolute -z-10 left-6 right-0 top-6 bottom-0 rounded-3xl bg-white/5 ring-1 ring-white/10"></div>

            {/* Primary card */}
            <div className="relative overflow-hidden ring-1 ring-white/10 sm:p-8 bg-[#0c0c0e] rounded-3xl pt-6 pr-6 pb-6 pl-6 shadow-2xl backdrop-blur-xl">
              {/* Close button inside the Cobalt Vault */}
              <button 
                onClick={() => setIsLoginModalOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors z-30"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Decorative inner glow */}
              <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl"></div>
              <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl"></div>

              {/* Badge */}
              <div className="flex justify-center">
                <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-500 px-4 py-1.5 text-emerald-950 shadow-lg ring-1 ring-white/20">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                    data-lucide="shield-check" className="lucide lucide-shield-check h-4 w-4">
                    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path>
                    <path d="m9 12 2 2 4-4"></path>
                  </svg>
                  <span className="text-xs font-medium">Fully Protected</span>
                </div>
              </div>

              {/* Title */}
              <h1 className="mt-5 text-center text-4xl font-semibold tracking-tight text-white sm:text-5xl">Cobalt Vault</h1>
              <p className="mt-1 text-center text-sm font-normal text-slate-300 sm:text-base">AURA Platform Gate</p>

              {/* Description */}
              <p className="mt-4 text-center text-xs text-slate-400 leading-relaxed px-2">
                Authenticate using one of the primary entry tokens below to access appropriate client tools.
              </p>

              {/* 3 Options */}
              <div className="mt-6 space-y-3">
                {[
                  {
                    role: "guest",
                    title: "Login as Guest",
                    desc: "Simulate event attendee camera & locked stream",
                    icon: <Smartphone className="w-5 h-5 text-emerald-400" />,
                    badge: "Free Access"
                  },
                  {
                    role: "organizer",
                    title: "Login as Organizer",
                    desc: "Configure filter bundles & download high-res files",
                    icon: <Sparkles className="w-5 h-5 text-cyan-400" />,
                    badge: "Active License"
                  },
                  {
                    role: "Developer",
                    title: "Login as Developer",
                    desc: "Inspect live audio/grain streams & latency diagnostics",
                    icon: <Cpu className="w-5 h-5 text-indigo-400" />,
                    badge: "Root Control"
                  }
                ].map((option) => (
                  <button
                    key={option.role}
                    type="button"
                    onClick={() => {
                      setLoggedInUserRole(option.role);
                      setIsLoginModalOpen(false);
                    }}
                    className="w-full text-left p-4 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-300 flex items-center gap-4 relative group"
                  >
                    <div className="p-3 rounded-xl bg-neutral-900 border border-white/10 shrink-0 text-white group-hover:scale-105 transition-transform">
                      {option.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs font-bold text-white block truncate">{option.title}</span>
                        <span className="text-[8px] uppercase tracking-wider font-bold text-neutral-500 bg-neutral-950 px-1.5 py-0.5 rounded border border-white/5">
                          {option.badge}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-1 font-light leading-normal">
                        {option.desc}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Note */}
              <p className="mt-5 text-center text-[10px] font-normal leading-relaxed text-slate-400">
                Authorized entry only. Sandbox sessions persist locally. Authentication logs are securely stored for compliance.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Floating Sandbox Portals Widget */}
      {activePortal === null && (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
          {isPortalsMenuOpen && (
            <div className="bg-neutral-900/90 border border-white/10 backdrop-blur-xl rounded-2xl p-3 shadow-2xl flex flex-col gap-2 min-w-[200px] animate-in slide-in-from-bottom duration-200">
              <span className="text-[9px] uppercase tracking-wider font-extrabold text-neutral-500 px-1">
                Select Sandbox Portal
              </span>
              <button
                onClick={() => {
                  setActivePortal("organizer");
                  setIsPortalsMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-xs font-bold text-indigo-300 transition-all flex items-center justify-between"
              >
                <span>Organizer Portal</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200">Setup</span>
              </button>
              <button
                onClick={() => {
                  setActivePortal("guest");
                  setIsPortalsMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl bg-pink-500/10 border border-pink-500/20 hover:bg-pink-500/20 text-xs font-bold text-pink-300 transition-all flex items-center justify-between"
              >
                <span>Guest Portal</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-200">Live Camera</span>
              </button>
              <button
                onClick={() => {
                  setActivePortal("developer");
                  setIsPortalsMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-xs font-bold text-emerald-300 transition-all flex items-center justify-between"
              >
                <span>Developer God Mode</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200">Root</span>
              </button>
            </div>
          )}

          <button
            onClick={() => setIsPortalsMenuOpen(!isPortalsMenuOpen)}
            className="px-4 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-indigo-600 hover:from-pink-600 hover:to-indigo-700 text-white font-extrabold text-xs tracking-wider uppercase transition-all shadow-lg flex items-center gap-2 border border-white/10 active:scale-95"
            title="Toggle Sandbox Portals"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            {isPortalsMenuOpen ? "Close Menu" : "Sandbox Portals"}
          </button>
        </div>
      )}

    </div>
  );
}
