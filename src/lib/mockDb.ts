import { EventLiveWall, PhotoShot } from "../types";

export const initialEvents: EventLiveWall[] = [
  {
    id: "EVT-881",
    name: "Akmal & Nabila Wedding Reception",
    coverPhoto: "https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/7762d37c-9e5c-470e-a613-764b5f8f7c48_1600w.webp",
    revealDate: "2026-07-20",
    revealTimeType: "during",
    cameraStyle: "Vintage",
    packageTier: "Unlimited Guests (RM 450.00)",
    allowGuestPreView: true,
    qrCodeUrl: "https://thesugarstack.com/join/EVT-881/qr",
    shortLink: "thesugarstack.com/join/EVT-881",
    organizerEmail: "akmal.malek@gmail.com",
    createdAt: "2026-07-10T12:00:00Z"
  },
  {
    id: "EVT-902",
    name: "KL Retro Street Fest 2026",
    coverPhoto: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80",
    revealDate: "2026-08-01",
    revealTimeType: "after",
    cameraStyle: "Chrome",
    packageTier: "Up to 100 Guests (RM 180.00)",
    allowGuestPreView: false,
    qrCodeUrl: "https://thesugarstack.com/join/EVT-902/qr",
    shortLink: "thesugarstack.com/join/EVT-902",
    organizerEmail: "festivals.my@outlook.com",
    createdAt: "2026-07-12T15:30:00Z"
  }
];

export const initialShots: PhotoShot[] = [
  {
    id: "SHT-101",
    eventId: "EVT-881",
    guestName: "Zharif",
    photoUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80",
    caption: "Selamat pengantin baru! Beautiful wedding",
    filterApplied: "Vintage",
    createdAt: "2026-07-15T18:00:00Z"
  },
  {
    id: "SHT-102",
    eventId: "EVT-881",
    guestName: "Nisha",
    photoUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&auto=format&fit=crop&q=80",
    caption: "Sanding session loading, gorgeous setting!",
    filterApplied: "Vintage",
    createdAt: "2026-07-15T18:15:00Z"
  },
  {
    id: "SHT-201",
    eventId: "EVT-902",
    guestName: "Darren",
    photoUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800&auto=format&fit=crop&q=80",
    caption: "Stage lights are crazy tonight!",
    filterApplied: "Chrome",
    createdAt: "2026-07-15T19:40:00Z"
  }
];
