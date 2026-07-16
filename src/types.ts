export interface UserProfile {
  name: string;
  age: number;
  gender: string;
  country: string;
  phone: string;
  email: string;
  role: 'organizer' | 'guest' | 'developer' | null;
}

export interface EventLiveWall {
  id: string;
  name: string;
  coverPhoto: string;
  revealDate: string;
  revealTimeType: 'during' | 'after';
  cameraStyle: 'Original' | 'Vintage' | 'Chrome';
  packageTier: string;
  allowGuestPreView: boolean;
  qrCodeUrl: string;
  shortLink: string;
  organizerEmail: string;
  createdAt: string;
}

export interface PhotoShot {
  id: string;
  eventId: string;
  guestName: string;
  photoUrl: string;
  caption: string;
  filterApplied: string;
  createdAt: string;
}
