
export enum AppState {
  SPLASH = 'SPLASH',
  HOME = 'HOME',
  CONVERSATION = 'CONVERSATION'
}

export interface SubscriptionInfo {
  status: 'active' | 'expired' | 'trial';
  expiryDate: number;
  planName: string;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  location: string;
  avatar?: string;
}

export interface Property {
  id: string;
  title: string;
  location: string;
  price: string;
  type: 'sale' | 'rent';
  image: string;
  videoUrl?: string;
  beds: number;
  baths: number;
  description?: string;
}

export interface TransferOptions {
  whatsapp?: string;
  email?: string;
  phone?: string;
  message?: string;
}

export interface Transcript {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  property?: Property;
  transferOptions?: TransferOptions;
}

export interface LeadData {
  name?: string;
  contact?: string;
  interest?: string;
  budget?: string;
  locationPreference?: string;
  urgency?: string;
  summary?: string;
}

export interface ConversationSession {
  id: string;
  startTime: number;
  transcripts: Transcript[];
  summary?: string;
  leadData?: LeadData;
}

export interface Booking {
  id: string;
  propertyId: string;
  propertyName: string;
  date: string;
  time: string;
  userName: string;
  contact: string;
}

export interface PropertyAlert {
  id: string;
  title: string;
  message: string;
  timestamp: number;
}
