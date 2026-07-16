import React, { useState, useEffect, useRef } from "react";
import { 
  Camera, 
  Plus, 
  Download, 
  RefreshCw, 
  Upload, 
  MessageSquare, 
  Menu, 
  X, 
  ChevronRight, 
  Sparkles, 
  ShieldCheck, 
  Coins, 
  Heart 
} from "lucide-react";
import { EventLiveWall, PhotoShot } from "../types";

interface GuestPortalProps {
  onClose: () => void;
  eventsList: EventLiveWall[];
  shotsList: PhotoShot[];
  onAddShot: (newShot: PhotoShot) => void;
}

export default function GuestPortal({ onClose, eventsList, shotsList, onAddShot }: GuestPortalProps) {
  // Navigation Menu state
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Flow State
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [guestName, setGuestName] = useState("");
  const [isJoined, setIsJoined] = useState(false);

  // Camera view state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [captionInput, setCaptionInput] = useState("");
  const [shotsLeft, setShotsLeft] = useState(5); // default 5 free shots
  const [extraShotsPurchased, setExtraShotsPurchased] = useState(0);

  // Extra shots purchase states (when shotsLeft === 0)
  const [purchaseSliderVal, setPurchaseSliderVal] = useState(10);
  const [isPurchasingShots, setIsPurchasingShots] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Camera device streams
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Auto pick first event if none selected
  useEffect(() => {
    if (eventsList.length > 0 && !selectedEventId) {
      setSelectedEventId(eventsList[0].id);
    }
  }, [eventsList, selectedEventId]);

  const activeEvent = eventsList.find(e => e.id === selectedEventId) || eventsList[0];

  // Join Event Live Wall
  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName || !selectedEventId) return;
    setIsJoined(true);
  };

  // Start real device camera or simulation
  const startCamera = async () => {
    if (shotsLeft <= 0) {
      showToast("No shots left! Please purchase more shots using our Slider below.");
      return;
    }
    setIsCameraActive(true);
    setCapturedPhoto(null);
    setCaptionInput("");

    // Try to trigger real camera stream
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" }, 
        audio: false 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn("Camera hardware access denied/unavailable, fallback to Simulation viewfinder.", err);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  // Trigger snapshot or simulate snapshot
  const takeSnapshot = () => {
    // If real video is active, draw to canvas
    if (videoRef.current && streamRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        
        // Apply camera style filter color matrices on the canvas if desired
        if (activeEvent?.cameraStyle === "Vintage") {
          // Warm vintage filter
          ctx.fillStyle = "rgba(245, 158, 11, 0.12)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (activeEvent?.cameraStyle === "Chrome") {
          // Silver cold filter
          ctx.fillStyle = "rgba(99, 102, 241, 0.08)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        const dataUrl = canvas.toDataURL("image/jpeg");
        setCapturedPhoto(dataUrl);
        stopCamera();
        return;
      }
    }

    // Viewfinder Simulation fallback
    const simulationPhotos = [
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&auto=format&fit=crop&q=80"
    ];
    const picked = simulationPhotos[Math.floor(Math.random() * simulationPhotos.length)];
    setCapturedPhoto(picked);
    stopCamera();
  };

  // Submit and upload photo
  const handleUpload = () => {
    if (!capturedPhoto || shotsLeft <= 0) return;

    const newShot: PhotoShot = {
      id: "SHT-" + Math.floor(100 + Math.random() * 900),
      eventId: activeEvent.id,
      guestName: guestName,
      photoUrl: capturedPhoto,
      caption: captionInput,
      filterApplied: activeEvent.cameraStyle,
      createdAt: new Date().toISOString()
    };

    onAddShot(newShot);
    setShotsLeft(prev => prev - 1);
    setCapturedPhoto(null);
    setIsCameraActive(false);
  };

  // Simulated purchase for extra shots (50sen / RM 0.50 per shot)
  const handlePurchaseShots = () => {
    setIsPurchasingShots(true);
    setTimeout(() => {
      setShotsLeft(prev => prev + purchaseSliderVal);
      setExtraShotsPurchased(prev => prev + purchaseSliderVal);
      setIsPurchasingShots(false);
      setPurchaseSuccess(true);
      setTimeout(() => setPurchaseSuccess(false), 3000);
    }, 1800);
  };

  // Filter shots for active event
  const currentEventShots = shotsList.filter(s => s.eventId === activeEvent?.id);

  // Unique contributors count
  const contributorsCount = Array.from(new Set(currentEventShots.map(s => s.guestName))).length;

  return (
    <div className="min-h-screen bg-[#070708] text-white flex flex-col relative overflow-hidden font-sans">
      
      {/* Blurred decorative glowing background accents */}
      <div className="absolute top-1/4 -right-20 w-[300px] h-[300px] bg-indigo-500/5 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-20 w-[300px] h-[300px] bg-pink-500/5 rounded-full blur-[90px] pointer-events-none" />

      {/* HEADER WITH HIDDEN MENU */}
      <header className="relative z-30 flex justify-between items-center px-6 py-4 border-b border-white/5 bg-[#070708]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {/* Menu Toggle */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white transition-all hover:bg-white/10"
            title="Toggle Menu"
          >
            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
            </div>
            <span className="font-extrabold text-sm tracking-widest text-pink-400">SUGARSTACK</span>
            <span className="text-[10px] font-mono tracking-widest text-neutral-500 px-2 py-0.5 rounded border border-white/5 bg-white/5">GUEST</span>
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
              <span className="text-[10px] tracking-[0.2em] font-bold text-neutral-500 uppercase block">Guest Identity</span>
              {isJoined ? (
                <div className="mt-2">
                  <span className="text-xs font-semibold text-white block">👋 Hello, {guestName}!</span>
                  <span className="text-[10px] text-pink-400 block font-mono">Shots left: {shotsLeft}</span>
                </div>
              ) : (
                <span className="text-xs text-neutral-400 italic block mt-1">Not joined yet</span>
              )}
            </div>

            <nav className="space-y-2">
              <span className="text-[9px] tracking-[0.2em] font-bold text-neutral-500 uppercase block mb-2">Navigation</span>
              <button 
                onClick={() => { setIsJoined(false); setIsMenuOpen(false); }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-neutral-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Change Event Live Wall
              </button>
            </nav>
          </div>

          <div className="space-y-4">
            <div className="p-3 bg-neutral-900/60 border border-white/5 rounded-xl text-[10px] text-neutral-400 leading-normal">
              Support Email: <span className="text-pink-400">sugarstack-developer@gmail.com</span>
            </div>
          </div>
        </div>
      )}

      {/* CORE VIEWPORT */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-center relative z-20">
        
        {!isJoined ? (
          /* SCAN QR SIMULATOR & NAME CAPTURE */
          <div className="max-w-md w-full mx-auto bg-neutral-900/50 border border-white/5 backdrop-blur-xl rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-2xl flex items-center justify-center mx-auto text-xs font-black mb-3">
                QR
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Enter Event Code</h2>
              <p className="text-xs text-neutral-400">
                To simulate scanning an event QR, select an active event below and write your name.
              </p>
            </div>

            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block mb-1">Select Event Wall to Join</label>
                <select 
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {eventsList.map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.id})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block mb-1">Your Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Alicia"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-bold text-xs tracking-wider uppercase transition-all shadow-lg shadow-pink-500/20 flex items-center justify-center gap-2 mt-2"
              >
                Scan Code & Join Wall
              </button>
            </form>
          </div>
        ) : (
          /* EVENT LIVE WALL VIEWPORT */
          <div className="space-y-6 w-full flex flex-col h-full justify-between">
            
            {/* Top Cover Image Area */}
            <div className="relative w-full h-40 sm:h-48 rounded-3xl overflow-hidden border border-white/5">
              <img 
                src={activeEvent?.coverPhoto} 
                alt="Event cover" 
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              
              {/* Event title overlay in center-bottom */}
              <div className="absolute bottom-4 left-6 right-6 text-center">
                <span className="text-[8px] sm:text-[9px] font-mono tracking-[0.3em] font-bold text-pink-400 uppercase bg-pink-500/10 px-2.5 py-1 rounded-full">
                  LIVE MEMORY STREAM
                </span>
                <h1 className="text-lg sm:text-2xl font-black text-white mt-2 leading-tight">
                  {activeEvent?.name}
                </h1>
              </div>

              {/* Add shot symbol on upper screen right */}
              <button
                onClick={startCamera}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-pink-500 hover:bg-pink-600 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                title="Add Shot (+)"
              >
                <Plus className="w-5 h-5 font-black" />
              </button>
            </div>

            {/* Left & Right stats divisions */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-neutral-900/60 border border-white/5 text-center">
                <span className="text-[10px] text-neutral-500 uppercase font-mono block">Shots Captured</span>
                <span className="text-xl font-extrabold text-white mt-1 block font-mono">{currentEventShots.length} Shots</span>
              </div>
              <div className="p-4 rounded-2xl bg-neutral-900/60 border border-white/5 text-center">
                <span className="text-[10px] text-neutral-500 uppercase font-mono block">Contributors</span>
                <span className="text-xl font-extrabold text-white mt-1 block font-mono">{contributorsCount} Guests</span>
              </div>
            </div>

            {/* Rounded corner division for pictures in 2 columns */}
            <div className="p-4 sm:p-6 bg-neutral-900/20 border border-white/5 rounded-3xl">
              <span className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block mb-4">GUEST SHOTSTREAM</span>
              
              {(!activeEvent?.allowGuestPreView) ? (
                /* Setting F: Locked placeholder text */
                <div className="py-12 text-center space-y-3">
                  <span className="text-2xl">🔒</span>
                  <h3 className="text-xs font-bold text-white">Photos locked until official reveal</h3>
                  <p className="text-[10px] text-neutral-500 max-w-xs mx-auto">
                    The host has set this wall to reveal all snaps on <strong className="text-pink-400 font-bold">{activeEvent.revealDate}</strong>. Add your snaps to the pool in the meantime!
                  </p>
                </div>
              ) : currentEventShots.length === 0 ? (
                <div className="py-12 text-center text-xs text-neutral-500">
                  No photos captured yet. Be the first contributor by clicking the (+) button!
                </div>
              ) : (
                /* 2-column image stream with custom gap & padding */
                <div className="grid grid-cols-2 gap-4">
                  {currentEventShots.map((shot) => (
                    <div 
                      key={shot.id} 
                      className="p-2 bg-neutral-900/60 border border-white/5 rounded-2xl space-y-2 group overflow-hidden"
                    >
                      <div className="relative aspect-square rounded-xl overflow-hidden bg-neutral-950">
                        <img 
                          src={shot.photoUrl} 
                          alt="Captured snap" 
                          className={`w-full h-full object-cover transition-all ${
                            shot.filterApplied === "Vintage" ? "sepia-[0.3] contrast-[1.15] brightness-[0.95]" : 
                            shot.filterApplied === "Chrome" ? "saturate-[0.7] contrast-[1.25]" : ""
                          }`}
                        />
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-[8px] font-mono text-neutral-300">
                          {shot.filterApplied} Film
                        </span>
                      </div>
                      <div className="px-1 space-y-0.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-white">@{shot.guestName}</span>
                          <span className="text-[8px] text-neutral-500 font-mono">
                            {new Date(shot.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                        {shot.caption && (
                          <p className="text-[10px] text-neutral-400 italic font-light truncate">
                            "{shot.caption}"
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom screen display shots left */}
            <div className="border-t border-white/5 pt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs text-neutral-400">
                  You have <strong className="text-white font-mono">{shotsLeft} shots</strong> remaining in your disposable film roll.
                </span>
              </div>

              {shotsLeft === 0 && (
                /* Slider control to purchase shots for 50sen per shot */
                <div className="w-full max-w-sm bg-neutral-900/80 border border-pink-500/20 p-4 rounded-2xl space-y-3 animate-in slide-in-from-bottom duration-300">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase text-pink-400 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 animate-spin" /> Purchase Extra Film Shots
                    </span>
                    <span className="text-xs font-black text-white">RM {(purchaseSliderVal * 0.50).toFixed(2)}</span>
                  </div>

                  <div className="space-y-1">
                    <input 
                      type="range"
                      min={10}
                      max={100}
                      step={10}
                      value={purchaseSliderVal}
                      onChange={(e) => setPurchaseSliderVal(parseInt(e.target.value, 10))}
                      className="w-full accent-pink-500 bg-neutral-950"
                    />
                    <div className="flex justify-between text-[8px] text-neutral-500 font-mono">
                      <span>10 SHOTS (RM 5)</span>
                      <span>50 SHOTS (RM 25)</span>
                      <span>100 SHOTS (RM 50)</span>
                    </div>
                  </div>

                  <button
                    onClick={handlePurchaseShots}
                    disabled={isPurchasingShots}
                    className="w-full py-2 bg-pink-500 hover:bg-pink-600 disabled:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    {isPurchasingShots ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                        PROCESSING RM CHECKOUT...
                      </>
                    ) : (
                      <>
                        Slide to Buy {purchaseSliderVal} Shots (RM {(purchaseSliderVal * 0.50).toFixed(2)})
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[8px] text-neutral-500 font-medium">
                    <Heart className="w-3 h-3 text-pink-400" /> 2% of this purchase goes directly to families in need.
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* CAMERA VIEWFINDER MODAL */}
      {isCameraActive && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col justify-between">
          {/* Header */}
          <div className="px-6 py-4 flex justify-between items-center border-b border-white/5 bg-black/85 backdrop-blur-md">
            <span className="text-xs font-mono font-bold tracking-widest text-neutral-400">
              {activeEvent?.cameraStyle} Film Camera Stream
            </span>
            <button 
              onClick={stopCamera}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Video Viewport / Capture Area */}
          <div className="flex-1 relative flex items-center justify-center bg-[#070708] overflow-hidden">
            <video 
              ref={videoRef}
              autoPlay 
              playsInline 
              className="w-full h-full max-h-[64vh] object-cover"
            />

            {/* Filter Overlay Layer */}
            <div className={`absolute inset-0 pointer-events-none ${
              activeEvent?.cameraStyle === "Vintage" ? "bg-amber-500/10 mix-blend-multiply" : 
              activeEvent?.cameraStyle === "Chrome" ? "bg-indigo-500/5 mix-blend-color" : ""
            }`} />

            {/* Viewfinder Grid overlays */}
            <div className="absolute inset-0 border border-white/5 pointer-events-none flex flex-col justify-between">
              <div className="flex justify-between w-full p-4 text-[9px] text-white/40 font-mono">
                <span>FOCUS [AUTO]</span>
                <span>ISO 400</span>
              </div>
              <div className="flex justify-between w-full p-4 text-[9px] text-white/40 font-mono">
                <span>{activeEvent?.cameraStyle} FILTER</span>
                <span>GRID: ACTIVE</span>
              </div>
            </div>
          </div>

          {/* Camera Trigger panel */}
          <div className="p-8 bg-black/90 border-t border-white/5 flex flex-col items-center gap-4">
            <button
              onClick={takeSnapshot}
              className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center bg-transparent active:scale-95 transition-all p-1"
            >
              <div className="w-full h-full rounded-full bg-pink-500" />
            </button>
            <span className="text-[10px] text-neutral-500 font-mono uppercase tracking-widest">TAP TRIGGER TO SNAP KEPSAKE</span>
          </div>
        </div>
      )}

      {/* PHOTO PREVIEW MODAL */}
      {capturedPhoto && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col justify-between">
          {/* Header */}
          <div className="px-6 py-4 flex justify-between items-center border-b border-white/5 bg-black/85">
            <span className="text-xs font-mono font-bold tracking-widest text-emerald-400">
              SNAP CAPTURED
            </span>
            <button 
              onClick={() => {
                const link = document.createElement("a");
                link.href = capturedPhoto;
                link.download = `sugarstack-snap-${Date.now()}.jpg`;
                link.click();
              }}
              className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white"
              title="Download Photo"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>

          {/* Full Screen Captured Preview with Filter */}
          <div className="flex-1 relative flex items-center justify-center bg-[#070708] p-4">
            <div className="relative max-w-md w-full aspect-[3/4] bg-neutral-900 rounded-3xl overflow-hidden shadow-2xl p-3 border border-white/10">
              <img 
                src={capturedPhoto} 
                alt="Captured Preview" 
                className={`w-full h-full object-cover rounded-2xl ${
                  activeEvent?.cameraStyle === "Vintage" ? "sepia-[0.3] contrast-[1.15] brightness-[0.95]" : 
                  activeEvent?.cameraStyle === "Chrome" ? "saturate-[0.7] contrast-[1.25]" : ""
                }`}
              />
              <div className="absolute bottom-6 left-6 right-6 p-3 bg-black/60 backdrop-blur-md rounded-xl text-left border border-white/5">
                <span className="text-[9px] font-mono text-neutral-400 block uppercase">Captured By</span>
                <span className="text-xs font-bold text-white block">@{guestName}</span>
              </div>
            </div>
          </div>

          {/* Caption & Upload Panel */}
          <div className="p-6 bg-black/90 border-t border-white/5 space-y-4">
            <div className="relative">
              <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input 
                type="text"
                placeholder="Add caption to this snap..."
                value={captionInput}
                onChange={(e) => setCaptionInput(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-900 border border-white/10 text-xs text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={startCamera}
                className="py-3 rounded-xl bg-neutral-900 hover:bg-neutral-850 text-xs font-bold border border-white/5 transition-all text-neutral-300"
              >
                Retake Snap
              </button>
              <button
                onClick={handleUpload}
                className="py-3 rounded-xl bg-pink-500 hover:bg-pink-600 text-xs font-bold transition-all shadow-lg text-white"
              >
                Upload to Wall
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] bg-neutral-900 border border-pink-500/30 text-white text-xs px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-fade-in whitespace-nowrap">
          <Sparkles className="w-4 h-4 text-pink-400 animate-pulse shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
