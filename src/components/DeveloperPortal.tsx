import React, { useState } from "react";
import { 
  ShieldAlert, 
  Menu, 
  X, 
  TrendingUp, 
  Users, 
  Camera, 
  Layers, 
  DollarSign, 
  ExternalLink, 
  Search,
  User,
  Trash2,
  Download,
  Database
} from "lucide-react";
import { EventLiveWall, PhotoShot } from "../types";

interface DeveloperPortalProps {
  onClose: () => void;
  eventsList: EventLiveWall[];
  shotsList: PhotoShot[];
  onDeleteEvent: (id: string) => void;
  onDeleteShot: (id: string) => void;
  onInjectMockData: () => void;
}

export default function DeveloperPortal({ 
  onClose, 
  eventsList, 
  shotsList, 
  onDeleteEvent, 
  onDeleteShot,
  onInjectMockData 
}: DeveloperPortalProps) {
  // Navigation drawer state
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Search filter state
  const [searchTerm, setSearchTerm] = useState("");
  
  // Active selected organizer/event profile details
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // Calculate dynamic sales from pricing tiers
  const getEventPrice = (tierStr: string): number => {
    if (tierStr.includes("Free") || tierStr.includes("0.00")) return 0;
    if (tierStr.includes("13.00")) return 13;
    if (tierStr.includes("45.00")) return 45;
    if (tierStr.includes("90.00")) return 90;
    if (tierStr.includes("180.00")) return 180;
    if (tierStr.includes("270.00")) return 270;
    if (tierStr.includes("360.00")) return 360;
    if (tierStr.includes("450.00")) return 450;
    return 0;
  };

  const totalEventSales = eventsList.reduce((sum, evt) => sum + getEventPrice(evt.packageTier), 0);
  
  // Add some mock extra shots purchase sales
  const extraShotsSales = 34.50; 
  const totalSalesRM = totalEventSales + extraShotsSales;

  // Uniques
  const totalContributors = Array.from(new Set(shotsList.map(s => s.guestName))).length;
  const totalHosts = Array.from(new Set(eventsList.map(e => e.organizerEmail))).length;
  const totalUsers = totalHosts + totalContributors;

  const filteredEvents = eventsList.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.organizerEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#070708] text-white flex flex-col relative overflow-hidden font-sans">
      
      {/* Dev Terminal Purple background accent lights */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-emerald-500/5 rounded-full blur-[110px] pointer-events-none" />

      {/* HEADER SECTION WITH UPPER LEFT HIDDEN MENU */}
      <header className="relative z-30 flex justify-between items-center px-6 py-4 border-b border-white/5 bg-[#070708]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {/* Drawer Button */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white transition-all hover:bg-white/10"
            title="Toggle Menu"
          >
            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-emerald-500 flex items-center justify-center">
              <ShieldAlert className="w-3.5 h-3.5 text-neutral-950 font-black" />
            </div>
            <span className="font-extrabold text-sm tracking-widest text-emerald-400">SUGARSTACK</span>
            <span className="text-[10px] font-mono tracking-widest text-neutral-900 px-2 py-0.5 rounded bg-emerald-400 font-bold">GOD MODE</span>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-semibold text-neutral-300 transition-all border border-white/5"
        >
          Exit God Mode
        </button>
      </header>

      {/* HIDDEN DRAWER MENU */}
      {isMenuOpen && (
        <div className="absolute top-[65px] left-0 bottom-0 w-64 bg-[#0a0a0c] border-r border-white/5 z-40 p-5 flex flex-col justify-between animate-in slide-in-from-left duration-200">
          <div className="space-y-6">
            <div>
              <span className="text-[10px] tracking-[0.2em] font-bold text-neutral-500 uppercase block">Developer Session</span>
              <div className="mt-2">
                <span className="text-xs font-semibold text-emerald-400 block">⚡ Root Administrator</span>
                <span className="text-[10px] text-neutral-400 block font-mono">Status: Connected Live</span>
              </div>
            </div>

            <nav className="space-y-2">
              <span className="text-[9px] tracking-[0.2em] font-bold text-neutral-500 uppercase block mb-2">Controls</span>
              <button 
                onClick={onInjectMockData}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-emerald-400 hover:bg-emerald-500/5 transition-all flex items-center gap-2 border border-emerald-500/10"
              >
                <Database className="w-3.5 h-3.5" /> Inject Sample Streams
              </button>
            </nav>
          </div>

          <div className="space-y-4">
            <div className="p-3 bg-neutral-900/60 border border-white/5 rounded-xl text-[10px] text-neutral-400 leading-normal">
              Internal Dev Logs: Bound to port <span className="text-emerald-400">3000</span>.
            </div>
          </div>
        </div>
      )}

      {/* PORTAL CORE DASHBOARD */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6 relative z-20">
        
        {/* TOP KPI NUMBERS BAR */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          
          {/* Card 1: Sales */}
          <div className="border border-white/5 bg-neutral-900/40 p-4 rounded-2xl">
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Total Sales
            </span>
            <div className="mt-2">
              <span className="text-xl font-extrabold text-white font-mono">RM {totalSalesRM.toFixed(2)}</span>
              <span className="text-[8px] text-emerald-400 font-bold block mt-1">▲ 14.5% OVER RECENT</span>
            </div>
          </div>

          {/* Card 2: Users */}
          <div className="border border-white/5 bg-neutral-900/40 p-4 rounded-2xl">
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-indigo-400" /> Total Users
            </span>
            <div className="mt-2">
              <span className="text-xl font-extrabold text-white font-mono">{totalUsers} Users</span>
              <span className="text-[8px] text-neutral-500 block mt-1">{totalHosts} Hosts • {totalContributors} Guests</span>
            </div>
          </div>

          {/* Card 3: Contributors */}
          <div className="border border-white/5 bg-neutral-900/40 p-4 rounded-2xl">
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-pink-400" /> Contributors
            </span>
            <div className="mt-2">
              <span className="text-xl font-extrabold text-white font-mono">{totalContributors} Guests</span>
              <span className="text-[8px] text-pink-400 font-bold block mt-1">ACTIVE CONCURRENCIES</span>
            </div>
          </div>

          {/* Card 4: Events created */}
          <div className="border border-white/5 bg-neutral-900/40 p-4 rounded-2xl">
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-amber-400" /> Live Walls
            </span>
            <div className="mt-2">
              <span className="text-xl font-extrabold text-white font-mono">{eventsList.length} Created</span>
              <span className="text-[8px] text-amber-400 font-bold block mt-1">2% DONATIONS PLEDGED</span>
            </div>
          </div>

          {/* Card 5: Shots */}
          <div className="border border-white/5 bg-neutral-900/40 p-4 rounded-2xl">
            <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400 flex items-center gap-1">
              <Camera className="w-3.5 h-3.5 text-red-400" /> Active Shots
            </span>
            <div className="mt-2">
              <span className="text-xl font-extrabold text-white font-mono">{shotsList.length} Captures</span>
              <span className="text-[8px] text-neutral-500 block mt-1">ZERO LOCAL STORAGE USED</span>
            </div>
          </div>

        </div>

        {/* MIDDLE SECTION: SEARCH & TABLES LIST */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Events & Organizer list */}
          <div className="lg:col-span-7 bg-neutral-900/30 border border-white/5 rounded-3xl p-6 space-y-4">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="text-md font-bold text-white">Event Live Walls & Hosts</h3>
                <p className="text-[10px] text-neutral-400 mt-0.5">Browse profiles, packages, and registered credentials.</p>
              </div>

              <div className="relative w-full sm:w-auto shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-500" />
                <input 
                  type="text" 
                  placeholder="Search walls..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-48 pl-9 pr-3 py-1.5 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {filteredEvents.map((evt) => (
                <div 
                  key={evt.id}
                  onClick={() => setSelectedEventId(evt.id)}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex justify-between items-center ${
                    selectedEventId === evt.id 
                      ? "bg-emerald-500/5 border-emerald-500/40" 
                      : "bg-neutral-950/40 border-white/5 hover:border-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={evt.coverPhoto} alt="Cover" className="w-10 h-10 rounded-xl object-cover border border-white/10 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-white block truncate">{evt.name}</span>
                      <span className="text-[9px] text-neutral-500 block truncate font-mono mt-0.5">{evt.organizerEmail}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-4">
                    <span className="text-[9px] font-mono font-bold text-neutral-400 bg-neutral-900 px-2 py-0.5 rounded">
                      ID: {evt.id}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono font-bold block mt-1">
                      {evt.packageTier.split(" (")[1]?.replace(")", "") || "Free"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick simulated injection warning */}
            <div className="p-3 bg-neutral-900/50 border border-white/5 rounded-xl flex items-center justify-between gap-3">
              <span className="text-[10px] text-neutral-400">Need immediate mockup content to showcase stream?</span>
              <button
                onClick={onInjectMockData}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-[10px] font-bold text-neutral-950 transition-all"
              >
                Inject Streams
              </button>
            </div>

          </div>

          {/* Right Column: Profile details & associated Shots contributed */}
          <div className="lg:col-span-5 space-y-4">
            
            {selectedEventId ? (
              (() => {
                const evt = eventsList.find(e => e.id === selectedEventId);
                const associatedShots = shotsList.filter(s => s.eventId === selectedEventId);
                if (!evt) return <div className="text-xs text-neutral-400 italic">Event not found</div>;
                
                return (
                  <div className="bg-neutral-900/30 border border-white/5 rounded-3xl p-6 space-y-5">
                    
                    {/* Event host metadata */}
                    <div className="space-y-2 border-b border-white/5 pb-4">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-neutral-400 block">HOST ACCOUNT INFO</span>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                          {evt.organizerEmail[0].toUpperCase()}
                        </div>
                        <div>
                          <strong className="text-xs text-white block">{evt.organizerEmail}</strong>
                          <span className="text-[9px] text-neutral-500 block">Joined SugarStack via Google</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 text-[10px] text-neutral-400 font-mono">
                        <div>
                          <span>AGE / GENDER: </span> <strong className="text-white">25 / M</strong>
                        </div>
                        <div>
                          <span>LOCATION: </span> <strong className="text-white">Malaysia</strong>
                        </div>
                      </div>
                    </div>

                    {/* Associated Shots Contributed details */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase font-mono tracking-widest text-neutral-400">Shots contributed ({associatedShots.length})</span>
                        
                        <button
                          onClick={() => onDeleteEvent(evt.id)}
                          className="text-[10px] text-red-400 font-bold hover:underline flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete Wall
                        </button>
                      </div>

                      {associatedShots.length === 0 ? (
                        <p className="text-[11px] text-neutral-500 italic py-6 text-center">No shots contributed to this event yet.</p>
                      ) : (
                        <div className="grid grid-cols-3 gap-2 max-h-[220px] overflow-y-auto pr-1">
                          {associatedShots.map((shot) => (
                            <div key={shot.id} className="relative group rounded-xl overflow-hidden aspect-square bg-neutral-950 border border-white/5">
                              <img src={shot.photoUrl} alt="Shot" className="w-full h-full object-cover" />
                              
                              <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                                <span className="text-[8px] font-bold text-white truncate">@{shot.guestName}</span>
                                <div className="flex justify-between items-center">
                                  <button 
                                    onClick={() => {
                                      const link = document.createElement("a");
                                      link.href = shot.photoUrl;
                                      link.download = `sugarstack-shot-${shot.id}.jpg`;
                                      link.click();
                                    }}
                                    className="p-1 rounded bg-white/10 text-white hover:bg-white/20"
                                    title="Download"
                                  >
                                    <Download className="w-3 h-3" />
                                  </button>
                                  <button 
                                    onClick={() => onDeleteShot(shot.id)}
                                    className="p-1 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30"
                                    title="Delete Shot"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                );
              })()
            ) : (
              <div className="bg-neutral-900/10 border border-dashed border-white/5 rounded-3xl p-12 text-center text-xs text-neutral-500 italic">
                Select an event from the list on the left to view host profile details, camera style specs, and contributed shots.
              </div>
            )}

          </div>

        </div>

      </main>

    </div>
  );
}
