import React from "react";
import { 
  Tv, 
  BookOpen, 
  QrCode,
  Tag
} from "lucide-react";

interface DigitalProduct {
  id: string;
  name: string;
  category: string;
  priceRM: number;
  unit?: string;
  image: string;
  description: string;
  icon: React.ReactNode;
}

interface DigitalStorefrontProps {
  onSelectOption?: (optionName: string) => void;
}

export default function DigitalStorefront({ onSelectOption }: DigitalStorefrontProps) {
  const digitalProducts: DigitalProduct[] = [
    {
      id: "ADDON-QR",
      name: "Qr Standee",
      category: "Physical Assets",
      priceRM: 29.00,
      unit: "/ standee",
      image: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=500&auto=format&fit=crop&q=80",
      description: "Elegant double-sided clear acrylic table standees printed with your custom album QR code. Place them on guest tables or bar counters for quick scanning.",
      icon: <QrCode className="w-5 h-5 text-indigo-400" />
    },
    {
      id: "ADDON-TV",
      name: "Live Photo Stream TV Projector",
      category: "Digital Broadcast",
      priceRM: 49.00,
      unit: "",
      image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=500&auto=format&fit=crop&q=80",
      description: "Instantly stream uploaded guest candids live on venue screens, banquet hall TVs, or projector boards with modern transition layouts and automatic content moderation.",
      icon: <Tv className="w-5 h-5 text-purple-400" />
    },
    {
      id: "ADDON-PB",
      name: "Photobook",
      category: "Physical Keepsakes",
      priceRM: 180.00,
      unit: "/ book",
      image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&auto=format&fit=crop&q=80",
      description: "A gorgeous custom-designed physical album featuring all behind-the-scenes memories from your special event, hand-bound with thick lustre-finish paper.",
      icon: <BookOpen className="w-5 h-5 text-pink-400" />
    }
  ];

  return (
    <div className="w-full bg-neutral-950/40 border border-white/5 rounded-[2.5rem] p-6 sm:p-10 relative overflow-hidden mt-12">
      
      {/* Decorative gradients */}
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-pink-500/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />

      <div className="relative z-10 text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[9px] text-indigo-400 font-bold uppercase tracking-wider mb-3">
          <Tag className="w-3 h-3" /> PREMIUM UPGRADES
        </div>
        <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Event Customizer Add-Ons</h3>
        <p className="text-xs sm:text-sm text-neutral-400 mt-2 font-light leading-relaxed">
          Enhance your live wall, table setup, and event memory experience with our professional options.
        </p>
      </div>
 
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {digitalProducts.map((prod) => (
          <div 
            key={prod.id} 
            className="border border-white/5 bg-neutral-900/40 rounded-3xl overflow-hidden p-6 flex flex-col justify-between hover:border-indigo-500/20 hover:bg-neutral-900/60 transition-all duration-300 group text-left"
          >
            <div className="space-y-4">
              {/* Product Image and Icon overlay */}
              <div className="relative h-44 rounded-2xl overflow-hidden bg-neutral-950">
                <img 
                  src={prod.image} 
                  alt={prod.name} 
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-[8px] font-mono text-neutral-300 uppercase tracking-wider">
                  {prod.category}
                </span>
                <div className="absolute bottom-3 left-3 p-2 bg-neutral-900/80 backdrop-blur-md rounded-xl border border-white/10">
                  {prod.icon}
                </div>
              </div>

              {/* Product Info */}
              <div className="space-y-2">
                <h4 className="text-base sm:text-lg font-bold text-white leading-snug">{prod.name}</h4>
                <p className="text-xs text-neutral-400 font-light leading-relaxed min-h-[4.5rem]">
                  {prod.description}
                </p>
              </div>
            </div>
 
            {/* CTA and Price section following package styling */}
            <div className="pt-6 mt-6 border-t border-white/5 flex flex-col gap-4">
              <div className="flex flex-col">
                <span className="text-[10px] text-neutral-500 uppercase tracking-wider font-semibold">Single Event Rate</span>
                <span className="text-2xl font-extrabold text-white font-mono mt-0.5">
                  RM {prod.priceRM.toFixed(0)}
                  {prod.unit && <span className="text-xs text-neutral-400 font-light normal-case"> {prod.unit}</span>}
                </span>
              </div>

              {/* Get Started Styled Button */}
              <button
                onClick={() => onSelectOption?.(prod.name)}
                className="shiny-cta text-xs px-1 py-1 hover:scale-105 transition-transform w-full text-center"
              >
                <span className="shiny-cta-inner !py-2.5 !px-4 uppercase tracking-widest text-[9px] font-bold block w-full text-center">
                  Reserve {prod.name}
                </span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
