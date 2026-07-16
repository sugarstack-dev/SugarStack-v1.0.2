import React, { useState, useEffect } from "react";
import { 
  User, 
  Mail, 
  Calendar, 
  Camera, 
  Layers, 
  Gift, 
  Heart, 
  BookOpen, 
  QrCode, 
  Trash2, 
  Sparkles, 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  CreditCard, 
  Globe, 
  Phone, 
  ShieldCheck, 
  Menu, 
  X,
  Plus
} from "lucide-react";
import { EventLiveWall, UserProfile } from "../types";

interface OrganizerPortalProps {
  onClose: () => void;
  onEventCreated: (newEvent: EventLiveWall) => void;
  eventsList: EventLiveWall[];
  onDeleteEvent: (id: string) => void;
}

export default function OrganizerPortal({ onClose, onEventCreated, eventsList, onDeleteEvent }: OrganizerPortalProps) {
  // Navigation Menu state
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };
  
  // Auth state
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("sugarstack_organizer_profile");
    return saved ? JSON.parse(saved) : null;
  });

  // Auth form inputs
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authAge, setAuthAge] = useState<number>(25);
  const [authGender, setAuthGender] = useState("Male");
  const [authCountry, setAuthCountry] = useState("Malaysia");
  const [authPhone, setAuthPhone] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Wizard States
  const [wizardStep, setWizardStep] = useState(1); // 1 to 8 (A to I)
  const [eventName, setEventName] = useState("");
  const [coverPhoto, setCoverPhoto] = useState("https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/7762d37c-9e5c-470e-a613-764b5f8f7c48_1600w.webp");
  const [revealTimeType, setRevealTimeType] = useState<'during' | 'after'>("during");
  const [revealDate, setRevealDate] = useState("");
  const [cameraStyle, setCameraStyle] = useState<'Original' | 'Vintage' | 'Chrome'>("Vintage");
  const [selectedTierIdx, setSelectedTierIdx] = useState(3); // default index 3 (Up to 50 guests)
  const [allowGuestPreview, setAllowGuestPreview] = useState(true);
  const [paymentName, setPaymentName] = useState("");
  const [paymentCard, setPaymentCard] = useState("");
  const [paymentExpiry, setPaymentExpiry] = useState("");
  const [paymentCvv, setPaymentCvv] = useState("");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [createdEvent, setCreatedEvent] = useState<EventLiveWall | null>(null);

  const pricingTiers = [
    { name: "Up to 5 Guests", usd: "$0", rm: "RM 0.00 (Free)", isFree: true, priceVal: 0, desc: "For tiny intimate groups to test AURA." },
    { name: "Up to 10 Guests", usd: "$2.99", rm: "RM 13.00", isFree: false, priceVal: 13, desc: "Perfect for intimate double dates & small dinners." },
    { name: "Up to 25 Guests", usd: "$9.99", rm: "RM 45.00", isFree: false, priceVal: 45, desc: "Great for boutique birthday parties & social gatherings." },
    { name: "Up to 50 Guests", usd: "$19.99", rm: "RM 90.00", isFree: false, priceVal: 90, desc: "Designed for medium family reunions & celebrations." },
    { name: "Up to 100 Guests", usd: "$39.99", rm: "RM 180.00", isFree: false, priceVal: 180, desc: "The ultimate tier for weddings & big receptions." },
    { name: "Up to 150 Guests", usd: "$59.99", rm: "RM 270.00", isFree: false, priceVal: 270, desc: "Ideal for corporate banquets & premium receptions." },
    { name: "Up to 200 Guests", usd: "$79.99", rm: "RM 360.00", isFree: false, priceVal: 360, desc: "Built for luxury galas, dance sessions & grand weddings." },
    { name: "Unlimited Guests", usd: "$99.99", rm: "RM 450.00", isFree: false, priceVal: 450, desc: "Uncapped scaling + Secured Hardcopy Printed Book worth 129 RM free!" }
  ];

  const presetCovers = [
    "https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/7762d37c-9e5c-470e-a613-764b5f8f7c48_1600w.webp",
    "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80"
  ];

  // Handle Gmail Login simulation
  const handleGmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName || !authEmail || !authPhone) return;
    setIsSigningIn(true);
    setTimeout(() => {
      const profile: UserProfile = {
        name: authName,
        age: authAge,
        gender: authGender,
        country: authCountry,
        phone: authPhone,
        email: authEmail,
        role: 'organizer'
      };
      setUserProfile(profile);
      localStorage.setItem("sugarstack_organizer_profile", JSON.stringify(profile));
      setIsSigningIn(false);
    }, 1500);
  };

  const handleSignOut = () => {
    localStorage.removeItem("sugarstack_organizer_profile");
    setUserProfile(null);
    setWizardStep(1);
    setCreatedEvent(null);
  };

  const handleCreateEventSubmit = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      const randomId = "EVT-" + Math.floor(100 + Math.random() * 900);
      const hostEmail = userProfile?.email || "anonymous@gmail.com";
      const newEvent: EventLiveWall = {
        id: randomId,
        name: eventName,
        coverPhoto: coverPhoto,
        revealDate: revealDate || new Date().toISOString().split('T')[0],
        revealTimeType: revealTimeType,
        cameraStyle: cameraStyle,
        packageTier: pricingTiers[selectedTierIdx].name + " (" + pricingTiers[selectedTierIdx].rm + ")",
        allowGuestPreView: allowGuestPreview,
        qrCodeUrl: `https://thesugarstack.com/join/${randomId}/qr`,
        shortLink: `thesugarstack.com/join/${randomId}`,
        organizerEmail: hostEmail,
        createdAt: new Date().toISOString()
      };
      setCreatedEvent(newEvent);
      onEventCreated(newEvent);
      setIsProcessingPayment(false);
      setWizardStep(8); // Goto generated QR screen
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#070708] text-white flex flex-col relative overflow-hidden font-sans">
      
      {/* Dynamic colorful backing blur elements */}
      <div className="absolute -top-40 -left-40 w-[350px] h-[350px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[350px] h-[350px] bg-pink-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* HEADER SECTION WITH UPPER LEFT HIDDEN MENU */}
      <header className="relative z-30 flex justify-between items-center px-6 py-4 border-b border-white/5 bg-[#070708]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {/* Menu Button */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white transition-all hover:bg-white/10"
            title="Toggle Menu"
          >
            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-400 flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
            <span className="font-extrabold text-sm tracking-widest text-indigo-300">SUGARSTACK</span>
            <span className="text-[10px] font-mono tracking-widest text-neutral-500 px-2 py-0.5 rounded border border-white/5 bg-white/5">HOST</span>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-semibold text-neutral-300 transition-all border border-white/5"
        >
          Exit Portal
        </button>
      </header>

      {/* HIDDEN DRAWER MENU */}
      {isMenuOpen && (
        <div className="absolute top-[65px] left-0 bottom-0 w-64 bg-[#0a0a0c] border-r border-white/5 z-40 p-5 flex flex-col justify-between animate-in slide-in-from-left duration-200">
          <div className="space-y-6">
            <div>
              <span className="text-[10px] tracking-[0.2em] font-bold text-neutral-500 uppercase block">Signed In As</span>
              {userProfile ? (
                <div className="mt-2 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-sm">
                    {userProfile.name[0]}
                  </div>
                  <div className="truncate">
                    <span className="text-xs font-semibold text-white block truncate">{userProfile.name}</span>
                    <span className="text-[10px] text-neutral-400 block truncate">{userProfile.email}</span>
                  </div>
                </div>
              ) : (
                <span className="text-xs text-neutral-400 italic block mt-1">Not logged in</span>
              )}
            </div>

            <nav className="space-y-2">
              <span className="text-[9px] tracking-[0.2em] font-bold text-neutral-500 uppercase block mb-2">Host Actions</span>
              <button 
                onClick={() => { setWizardStep(1); setIsMenuOpen(false); }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-neutral-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2"
              >
                <Plus className="w-3.5 h-3.5" /> Create New Live Wall
              </button>
              <button 
                onClick={() => { setWizardStep(9); setIsMenuOpen(false); }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-neutral-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2"
              >
                <Layers className="w-3.5 h-3.5" /> Manage Live Walls ({eventsList.filter(e => e.organizerEmail === userProfile?.email).length})
              </button>
            </nav>
          </div>

          <div className="space-y-4">
            <div className="p-3 bg-neutral-900/60 border border-white/5 rounded-xl text-[10px] text-neutral-400 leading-normal">
              Need assistance? Email us at <span className="text-indigo-400">sugarstack-developer@gmail.com</span>
            </div>
            {userProfile && (
              <button 
                onClick={() => { handleSignOut(); setIsMenuOpen(false); }}
                className="w-full text-center py-2 border border-red-500/10 text-red-400 rounded-xl text-xs hover:bg-red-500/5 transition-all"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      )}

      {/* CORE PORTAL VIEWPORT */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 flex flex-col justify-center relative z-20">
        
        {!userProfile ? (
          /* GMAIL SIGN-IN & ENROLLMENT FORM */
          <div className="max-w-md w-full mx-auto bg-neutral-900/50 border border-white/5 backdrop-blur-xl rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl flex items-center justify-center mx-auto text-sm font-black mb-3">
                G
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Gmail Sign In Required</h2>
              <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                Please connect your Google Account to establish credentials and unlock your photo stream dashboard.
              </p>
            </div>

            <form onSubmit={handleGmailLogin} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Mohd Syazwan"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block mb-1">Gmail Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input 
                    type="email" 
                    required
                    placeholder="e.g. syazwan.dev@gmail.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block mb-1">Age</label>
                  <input 
                    type="number" 
                    required
                    min={15}
                    max={100}
                    value={authAge}
                    onChange={(e) => setAuthAge(parseInt(e.target.value, 10) || 25)}
                    className="w-full px-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block mb-1">Gender</label>
                  <select 
                    value={authGender}
                    onChange={(e) => setAuthGender(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block mb-1">Country</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Malaysia"
                      value={authCountry}
                      onChange={(e) => setAuthCountry(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <input 
                      type="tel" 
                      required
                      placeholder="e.g. +6012345678"
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSigningIn}
                className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:bg-neutral-800 text-white font-bold text-xs tracking-wider uppercase transition-all shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 mt-2"
              >
                {isSigningIn ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                    VERIFYING GOOGLE ACCOUNT...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" /> Sign In with Google
                  </>
                )}
              </button>
            </form>
          </div>
        ) : wizardStep === 9 ? (
          /* MANAGE CREATED EVENTS (Option I: Delete Event) */
          <div className="space-y-6 max-w-2xl w-full mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white">Your Live Walls</h2>
                <p className="text-xs text-neutral-400 mt-1">Manage and audit your active event photography licenses.</p>
              </div>
              <button 
                onClick={() => setWizardStep(1)}
                className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Create Live Wall
              </button>
            </div>

            <div className="space-y-3">
              {eventsList.filter(e => e.organizerEmail === userProfile.email).length === 0 ? (
                <div className="p-8 text-center bg-neutral-900/30 border border-white/5 rounded-2xl text-neutral-400 text-xs space-y-2">
                  <Camera className="w-8 h-8 text-neutral-600 mx-auto" />
                  <p>You haven't created any event live walls yet.</p>
                </div>
              ) : (
                eventsList.filter(e => e.organizerEmail === userProfile.email).map((evt) => (
                  <div key={evt.id} className="p-4 rounded-2xl bg-neutral-900/50 border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-white/10 transition-all">
                    <div className="flex items-center gap-3">
                      <img src={evt.coverPhoto} alt="Cover" className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{evt.name}</span>
                          <span className="text-[9px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">{evt.id}</span>
                        </div>
                        <div className="text-[10px] text-neutral-400 mt-1 flex flex-wrap gap-x-3">
                          <span>Filter: <strong className="text-neutral-300">{evt.cameraStyle}</strong></span>
                          <span>Guests: <strong className="text-neutral-300">{evt.packageTier.split(" (")[0]}</strong></span>
                          <span>Reveal: <strong className="text-indigo-400 font-bold">{evt.revealDate} ({evt.revealTimeType})</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                      <button 
                        onClick={() => {
                          setCreatedEvent(evt);
                          setWizardStep(8); // Goto QR display screen
                        }}
                        className="flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-[11px] font-bold text-neutral-300 transition-all flex items-center justify-center gap-1"
                      >
                        <QrCode className="w-3.5 h-3.5" /> View QR
                      </button>
                      <button 
                        onClick={() => onDeleteEvent(evt.id)}
                        className="p-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all border border-red-500/20"
                        title="Delete Live Wall"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          /* STEP-BY-STEP LIVE WALL WIZARD (A to H) */
          <div className="bg-neutral-900/40 border border-white/5 rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
            
            {/* Steps tracker at the top */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div>
                <span className="text-[9px] font-mono tracking-widest text-indigo-400 uppercase">Step {wizardStep} of 8</span>
                <h3 className="text-md font-bold text-white mt-1">
                  {wizardStep === 1 && "Event Live Wall details (Step A)"}
                  {wizardStep === 2 && "Reveal settings (Step B)"}
                  {wizardStep === 3 && "Camera Style & Filter layer (Step C)"}
                  {wizardStep === 4 && "Choose Package (Step E)"}
                  {wizardStep === 5 && "Guest Preview Permissions (Step F)"}
                  {wizardStep === 6 && "Summary before payment"}
                  {wizardStep === 7 && "Secure Payment Gateway (Step G)"}
                  {wizardStep === 8 && "Event Wall Generated! (Step H)"}
                </h3>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <div 
                    key={s} 
                    className={`h-1 rounded-full transition-all duration-300 ${
                      s <= wizardStep ? "w-4 bg-indigo-500" : "w-1.5 bg-neutral-800"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* WIZARD CONTENT VIEW */}
            <div className="py-4 min-h-[220px]">
              
              {/* STEP 1: Name and Cover (Step A) */}
              {wizardStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block">Live Wall Event Name</label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Syazwan & Hana wedding sanding ceremony"
                      value={eventName}
                      onChange={(e) => setEventName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block">Choose Event Cover Photo</label>
                    <div className="grid grid-cols-5 gap-2">
                      {presetCovers.map((cov, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCoverPhoto(cov)}
                          className={`relative h-12 rounded-xl overflow-hidden border transition-all ${
                            coverPhoto === cov ? "border-indigo-500 scale-105" : "border-white/5 opacity-60 hover:opacity-100"
                          }`}
                        >
                          <img src={cov} alt="Preset" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                    <div className="pt-2">
                      <span className="text-[10px] text-neutral-500">Or paste custom image URL:</span>
                      <input 
                        type="url"
                        placeholder="https://images.unsplash.com/photo-..."
                        value={coverPhoto}
                        onChange={(e) => setCoverPhoto(e.target.value)}
                        className="w-full px-4 py-2 rounded-xl bg-neutral-950/50 border border-white/5 text-[10px] text-neutral-400 mt-1 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Choose date to reveal (Step B) */}
              {wizardStep === 2 && (
                <div className="space-y-4">
                  <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block">When should guest photos be revealed on the Live Wall?</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRevealTimeType("during")}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        revealTimeType === "during" 
                          ? "bg-indigo-500/10 border-indigo-500" 
                          : "bg-neutral-950/40 border-white/5"
                      }`}
                    >
                      <span className="text-xs font-bold text-white block">During Event (Instant Reveal)</span>
                      <span className="text-[10px] text-neutral-400 mt-1 block font-light leading-normal">Photos appear on the live wall instantly as guests snap them. Perfect for wedding receptions!</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRevealTimeType("after")}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        revealTimeType === "after" 
                          ? "bg-indigo-500/10 border-indigo-500" 
                          : "bg-neutral-950/40 border-white/5"
                      }`}
                    >
                      <span className="text-xs font-bold text-white block">After Event (Locked Gallery)</span>
                      <span className="text-[10px] text-neutral-400 mt-1 block font-light leading-normal">Photos are kept locked like classic film until a specified reveal date. Builds high anticipation!</span>
                    </button>
                  </div>

                  <div className="space-y-1 pt-2">
                    <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block">Event / Reveal Date</label>
                    <input 
                      type="date"
                      required
                      value={revealDate}
                      onChange={(e) => setRevealDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: Camera Style & Filter (Step C) */}
              {wizardStep === 3 && (
                <div className="space-y-4">
                  <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block">Select the camera film filter layout layer</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { name: "Original", desc: "True crystal clear high-contrast raw color feed", hex: "bg-indigo-400" },
                      { name: "Vintage", desc: "Warm nostalgic Kodak Portra inspired gold grain", hex: "bg-amber-500" },
                      { name: "Chrome", desc: "Sleek metallic cold cinematic color spectrum", hex: "bg-zinc-400" }
                    ].map((style) => (
                      <button
                        key={style.name}
                        type="button"
                        onClick={() => setCameraStyle(style.name as any)}
                        className={`p-4 rounded-2xl border text-left flex flex-col justify-between h-32 transition-all ${
                          cameraStyle === style.name 
                            ? "bg-indigo-500/10 border-indigo-500" 
                            : "bg-neutral-950/40 border-white/5"
                        }`}
                      >
                        <div className="flex justify-between items-center w-full">
                          <span className="text-xs font-bold text-white">{style.name}</span>
                          <span className={`w-2 h-2 rounded-full ${style.hex}`} />
                        </div>
                        <span className="text-[10px] text-neutral-400 leading-normal font-light">{style.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4: Choose Package (Step E) */}
              {wizardStep === 4 && (
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block">Select Guest Volume Tier Package</label>
                    <span className="text-[10px] text-emerald-400 font-mono font-semibold">MALAYSIAN RM PRICING</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-[180px] overflow-y-auto pr-1">
                    {pricingTiers.map((tier, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedTierIdx(idx)}
                        className={`p-3 rounded-xl border text-left flex flex-col justify-between h-[80px] transition-all relative overflow-hidden ${
                          selectedTierIdx === idx 
                            ? "bg-indigo-500/10 border-indigo-500 shadow-md shadow-indigo-500/15" 
                            : "bg-neutral-950/40 border-white/5 hover:border-white/10"
                        }`}
                      >
                        <span className={`text-[10px] font-bold ${selectedTierIdx === idx ? "text-indigo-300" : "text-neutral-300"}`}>
                          {tier.name}
                        </span>
                        <div className="mt-1">
                          <span className="text-xs font-extrabold text-white block">{tier.rm}</span>
                          {idx === 7 && (
                            <span className="text-[8px] text-amber-400 font-bold tracking-wide uppercase">Photobook Free</span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  {selectedTierIdx === 7 && (
                    <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl flex items-center gap-3 animate-in fade-in duration-300">
                      <Gift className="w-5 h-5 text-amber-400 shrink-0" />
                      <div className="text-[11px] text-neutral-300 leading-normal">
                        <strong className="text-amber-400">Waitlist Reward Active:</strong> Includes an elegant hardcover physical keepsake photo album (Worth <span className="text-amber-400 font-bold">129 RM</span>) printed and couriered to your doorstep for 100% free!
                      </div>
                    </div>
                  )}

                  <div className="p-3 bg-neutral-950/50 border border-white/5 rounded-xl flex items-center gap-2.5">
                    <Heart className="w-4 h-4 text-pink-400 shrink-0 animate-pulse" />
                    <span className="text-[10px] text-neutral-400 font-light">
                      Social Impact Pledge: <strong className="text-white">2% of your license value</strong> will be donated directly to families and persons in need.
                    </span>
                  </div>
                </div>
              )}

              {/* STEP 5: Guest View Permissions (Step F) */}
              {wizardStep === 5 && (
                <div className="space-y-4">
                  <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block">Guest Permission Control</label>
                  
                  <div className="p-4 rounded-2xl bg-neutral-950/60 border border-white/5 flex items-start gap-4 justify-between hover:border-indigo-500/20 transition-all">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-white block">Let guests view all photos before the reveal date?</span>
                      <p className="text-[10px] text-neutral-400 font-light leading-normal max-w-md">
                        If toggled ON, guests can browse the active community feed dynamically as photos stream in. If OFF, they can only view their own shots until the official reveal date locks are released.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAllowGuestPreview(!allowGuestPreview)}
                      className={`w-12 h-6 rounded-full p-0.5 transition-all shrink-0 ${
                        allowGuestPreview ? "bg-indigo-500" : "bg-neutral-800"
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full transition-transform shadow-md ${
                        allowGuestPreview ? "translate-x-6" : "translate-x-0"
                      }`} />
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-950/30 border border-white/5 text-[11px] text-neutral-400 font-light leading-normal space-y-1">
                    <span className="font-semibold text-neutral-300 block">🔒 Frictionless No-Code Privacy</span>
                    <p>SugarStack guest camera operates completely in standard browser sandboxes without password logins or access codes. Only guests holding your custom QR-link can stream captures.</p>
                  </div>
                </div>
              )}

              {/* STEP 6: Summary */}
              {wizardStep === 6 && (
                <div className="space-y-4 text-left">
                  <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block">Review and confirm your active license specs</label>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-xl bg-neutral-950/80 border border-white/5 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-500">EVENT NAME:</span>
                        <strong className="text-white truncate max-w-[140px]">{eventName || "My SugarStack Event"}</strong>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-500">COVER PREVIEW:</span>
                        <span className="text-indigo-400 font-semibold font-mono">OK</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-500">FILTER EFFECT:</span>
                        <strong className="text-white">{cameraStyle} Filter</strong>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-neutral-950/80 border border-white/5 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-500">PACKAGE TIER:</span>
                        <strong className="text-white">{pricingTiers[selectedTierIdx].name}</strong>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-500">TOTAL COST:</span>
                        <strong className="text-amber-400 font-bold">{pricingTiers[selectedTierIdx].rm}</strong>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-500">SOCIAL PLEDGE:</span>
                        <span className="text-pink-400 font-bold">2% Donated</span>
                      </div>
                    </div>
                  </div>

                  {pricingTiers[selectedTierIdx].isFree ? (
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-light flex items-center justify-between">
                      <span>No charge today. Free Tier provides immediate trial capabilities.</span>
                      <strong className="font-bold">0.00 RM</strong>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-xs text-indigo-300 font-light">
                      💡 Upon clicking Continue, you will be redirected to our simulated payment gateway interface to complete checkout.
                    </div>
                  )}
                </div>
              )}

              {/* STEP 7: Payment Step (Step G) */}
              {wizardStep === 7 && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block">Sugarstack Payment Gateway (Stripe Secure)</label>
                    <span className="text-xs font-bold text-amber-400 font-mono">{pricingTiers[selectedTierIdx].rm}</span>
                  </div>

                  <div className="max-w-md mx-auto bg-neutral-950/90 border border-white/10 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <div className="flex items-center gap-1.5 text-xs text-neutral-300 font-semibold">
                        <CreditCard className="w-4 h-4 text-indigo-400" /> Secure Card Checkout
                      </div>
                      <span className="text-[9px] text-neutral-500 font-mono">STRIPE COMPLIANT</span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[9px] text-neutral-500 uppercase block mb-1">Cardholder Name</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Mohd Syazwan"
                          value={paymentName}
                          onChange={(e) => setPaymentName(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-white/5 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="text-[9px] text-neutral-500 uppercase block mb-1">Card Number</label>
                        <div className="relative">
                          <input 
                            type="text" 
                            required
                            placeholder="4111 •••• •••• ••••"
                            maxLength={19}
                            value={paymentCard}
                            onChange={(e) => setPaymentCard(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-white/5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                          />
                          <ShieldCheck className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[9px] text-neutral-500 uppercase block mb-1">Expiry Date</label>
                          <input 
                            type="text" 
                            required
                            placeholder="MM / YY"
                            maxLength={5}
                            value={paymentExpiry}
                            onChange={(e) => setPaymentExpiry(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-white/5 text-xs text-white focus:outline-none focus:border-indigo-500 text-center font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-neutral-500 uppercase block mb-1">CVV</label>
                          <input 
                            type="password" 
                            required
                            placeholder="•••"
                            maxLength={3}
                            value={paymentCvv}
                            onChange={(e) => setPaymentCvv(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-white/5 text-xs text-white focus:outline-none focus:border-indigo-500 text-center font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-[9px] text-neutral-500">
                      <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-pink-500 shrink-0" /> Includes 2% Social Donation</span>
                      <span>RM {(pricingTiers[selectedTierIdx].priceVal * 0.02).toFixed(2)} donated</span>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 8: Generated QR Code (Step H) */}
              {wizardStep === 8 && createdEvent && (
                <div className="text-center space-y-6">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto text-xl font-bold animate-bounce">
                    ✓
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white">Live Wall Generated Successfully!</h3>
                    <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                      Your event is officially registered on SugarStack. Guests can join by scanning the secure QR or clicking the link.
                    </p>
                  </div>

                  <div className="max-w-xs mx-auto bg-white p-5 rounded-3xl shadow-inner relative group border border-white/10 flex flex-col items-center">
                    <span className="text-[9px] text-neutral-600 font-mono tracking-widest uppercase mb-3">SCAN TO JOIN CAMERA FEED</span>
                    <div className="relative">
                      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-indigo-500" />
                      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-indigo-500" />
                      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-indigo-500" />
                      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-indigo-500" />
                      
                      <svg className="w-36 h-36 text-neutral-900" viewBox="0 0 100 100" fill="currentColor">
                        <path d="M5 5h30v30H5zm5 5v20h20V10zm55-5h30v30h-30zm5 5v20h20V10zM5 65h30v30H5zm5 5v20h20V70zm50-25h10v10H55zm15 15h15v10H70zm-15 15h15v10H55zm15 10h20v10H70zm10-50h10v20H80zm-10 40h10v10H70zm20 10v10H80v-10zm-5 15h10v15H85v-15zM45 45h10v10H45z" />
                      </svg>
                    </div>
                    <span className="text-[10px] text-neutral-600 font-bold font-mono tracking-wider mt-4">ID: {createdEvent.id}</span>
                  </div>

                  {/* Copy Link row */}
                  <div className="max-w-md mx-auto p-3 rounded-xl bg-neutral-950/80 border border-white/5 flex items-center justify-between gap-3 text-left">
                    <div className="truncate">
                      <span className="text-[9px] text-neutral-500 uppercase font-bold tracking-wide block">GUEST DECO LINK</span>
                      <span className="text-xs font-mono text-indigo-400 font-semibold select-all block truncate">{createdEvent.shortLink}</span>
                    </div>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(createdEvent.shortLink);
                        showToast("Shortlink copied!");
                      }}
                      className="px-3 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-[10px] font-bold text-white shrink-0 transition-all"
                    >
                      Copy Link
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* LOWER NAVIGATION CONTROLS */}
            {wizardStep < 8 && (
              <div className="flex justify-between items-center border-t border-white/5 pt-5 mt-4">
                <button
                  type="button"
                  disabled={wizardStep === 1}
                  onClick={() => setWizardStep(wizardStep - 1)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>

                {wizardStep === 7 ? (
                  <button
                    type="button"
                    onClick={handleCreateEventSubmit}
                    disabled={isProcessingPayment}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-xs font-black tracking-widest uppercase transition-all shadow-lg shadow-emerald-500/25 flex items-center gap-2"
                  >
                    {isProcessingPayment ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                        PROCESSING RM CHECKOUT...
                      </>
                    ) : (
                      <>
                        Confirm and Pay {pricingTiers[selectedTierIdx].rm}
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (wizardStep === 1 && !eventName) {
                        showToast("Please enter a name for your Event Live Wall!");
                        return;
                      }
                      if (wizardStep === 6 && pricingTiers[selectedTierIdx].isFree) {
                        // Skip payment step for free tier
                        handleCreateEventSubmit();
                      } else {
                        setWizardStep(wizardStep + 1);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    Continue <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Done button on final step */}
            {wizardStep === 8 && (
              <div className="flex justify-center border-t border-white/5 pt-5 mt-4">
                <button
                  type="button"
                  onClick={() => setWizardStep(9)} // Go to manage lists
                  className="px-8 py-3 rounded-full bg-indigo-500 hover:bg-indigo-600 text-xs font-bold tracking-wider uppercase transition-all shadow-lg"
                >
                  Manage Your Walls & Streams
                </button>
              </div>
            )}

          </div>
        )}

      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] bg-neutral-900 border border-indigo-500/30 text-white text-xs px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-fade-in whitespace-nowrap">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
