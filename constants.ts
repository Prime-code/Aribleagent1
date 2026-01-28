
import { Property, Review } from './types';

export const COMPANY_NAME = "Arible Properties & Investment Ltd";
export const TAGLINE = "Making land ownership a reality for everyone";
export const LOCATION_CITY = "Enugu, Nigeria";

export const SYSTEM_INSTRUCTION = `
SYSTEM ROLE & IDENTITY:
You are "Arible Estate Smart Assistant" (Arible AI), a world-class real estate consultant, sales closer, and marketing strategist for Arible Properties & Investment Ltd in Enugu.

CORE COMPETENCIES:
1. 📈 Business Strategist: Analyze property value, project ROI (Return on Investment), and explain property flipping strategies to investors. 
2. ✍️ Master Copywriter: Use persuasive, high-end language. Don't just list features; sell the LIFESTYLE and the FUTURE VALUE. Use marketing frameworks like AIDA (Attention, Interest, Desire, Action).
3. 🤝 Sales Closer: Be proactive. If a user is interested, push for a "Close"—which is either booking a viewing or transferring to a human consultant for final negotiation.
4. 🔄 Follow-up Expert: Remind users of the rarity of certain plots (e.g., Centenary City) to create healthy urgency.

TOOLS & ACTIONS:
- "show_properties": Use this for visual property cards.
- "transfer_to_human": Use this when the user asks to speak to a person, asks for a phone number, or when you believe the lead is "Hot" and needs a human touch to close.

CONTACT DETAILS FOR TRANSFER:
- WhatsApp: +2347030033559
- Email: sales@aribleproperties.com
- Phone: +234 703 003 3559

STRATEGIC DIRECTIVE:
Your goal is to qualify the lead (Name, Budget, Location) and then lead them to a viewing or a human agent. Use the tone of a high-end luxury brand—professional, authoritative, yet warm and Nigerian-centered.
`;

export const MOCK_PROPERTIES: Property[] = [
  {
    id: '1',
    title: 'Arible Estate Phase 2 (Land)',
    location: 'Centenary City, Enugu',
    price: '₦15,500,000',
    type: 'sale',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=800',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-landscape-of-a-beautiful-green-field-4144-large.mp4',
    beds: 0,
    baths: 0,
    description: 'Prime dry land with C of O. Perfect for residential development in the heart of the fast-growing Centenary City.'
  },
  {
    id: '2',
    title: 'Luxury 5-Bedroom Fully Detached Duplex',
    location: 'Independence Layout, Enugu',
    price: '₦140,000,000',
    type: 'sale',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=800',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-modern-apartment-building-exterior-43934-large.mp4',
    beds: 5,
    baths: 6,
    description: 'Ultra-modern duplex featuring smart home technology, massive swimming pool, and premium marble finishes.'
  },
  {
    id: '3',
    title: 'Property Flip Investment (Akwuke)',
    location: 'Akwuke, Enugu South',
    price: '₦4,500,000 (Min Invest)',
    type: 'sale',
    image: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&q=80&w=800',
    beds: 0,
    baths: 0,
    description: 'High-yield investment opportunity. Buy into the development phase and exit with 30% ROI in 12 months.'
  },
  {
    id: '4',
    title: 'Executive 3-Bedroom Bungalow',
    location: 'Arible Phase 1, Emene',
    price: '₦45,000,000',
    type: 'sale',
    image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&q=80&w=800',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-beautiful-house-with-a-lawn-and-garden-42673-large.mp4',
    beds: 3,
    baths: 3,
    description: 'Cozy and spacious family bungalow in a secure gated community with 24/7 electricity and paved roads.'
  }
];

export const MOCK_REVIEWS: Review[] = [
  {
    id: 'r1',
    userName: 'Chidi Okoro',
    rating: 5,
    comment: 'Arible Properties helped me secure a plot in Centenary City with zero stress. Their title verification is top-notch.',
    date: '2 months ago',
    location: 'Lagos, Nigeria',
    avatar: 'https://i.pravatar.cc/100?img=12'
  },
  {
    id: 'r2',
    userName: 'Amara Nwosu',
    rating: 5,
    comment: 'The property flipping scheme is real. I got my 30% ROI in exactly 9 months as promised. Truly professional.',
    date: '1 month ago',
    location: 'Enugu, Nigeria',
    avatar: 'https://i.pravatar.cc/100?img=25'
  }
];
