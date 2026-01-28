
import React, { useState, useEffect } from 'react';
import { AppState, Review, Property, Booking, PropertyAlert, SubscriptionInfo } from './types';
import SplashScreen from './components/SplashScreen';
import VoiceInterface from './components/VoiceInterface';
import AdminPortal from './components/AdminPortal';
import PropertyGallery from './components/PropertyGallery';
import { COMPANY_NAME, TAGLINE, MOCK_REVIEWS } from './constants';
import { Phone, Building2, Bell, X, Calendar, CheckCircle2, Mail, Facebook, Instagram, Linkedin, Twitter, Lock, AlertTriangle, MessageSquare, Heart } from 'lucide-react';

const SUBSCRIPTION_KEY = 'arible_subscription_status';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SPLASH);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [favoriteProperties, setFavoriteProperties] = useState<string[]>([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [userReview, setUserReview] = useState('');
  const [reviews, setReviews] = useState<Review[]>(MOCK_REVIEWS);
  const [bookingProperty, setBookingProperty] = useState<Property | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [alerts, setAlerts] = useState<PropertyAlert[]>([]);
  const [showBookingSuccess, setShowBookingSuccess] = useState(false);
  const [subscription, setSubscription] = useState<SubscriptionInfo>({
    status: 'trial',
    expiryDate: Date.now() + 7 * 24 * 60 * 60 * 1000,
    planName: 'Basic Trial'
  });

  useEffect(() => {
    const savedSub = localStorage.getItem(SUBSCRIPTION_KEY);
    if (savedSub) setSubscription(JSON.parse(savedSub));

    const timer = setTimeout(() => {
      setAlerts([{
        id: 'a1',
        title: 'Price Drop Alert!',
        message: 'A plot in Centenary City is now 10% off. Check current listings.',
        timestamp: Date.now()
      }]);
    }, 15000);
    return () => clearTimeout(timer);
  }, []);

  const handleStartExperience = () => {
    setTimeout(() => {
      setAppState(AppState.HOME);
      if (subscription.expiryDate > Date.now()) {
        setIsVoiceOpen(true);
      }
    }, 1000);
  };

  const isSubscriptionActive = subscription.expiryDate > Date.now();

  const toggleFavoriteProperty = (id: string) => {
    setFavoriteProperties(prev => prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]);
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userReview.trim()) return;
    const newReview: Review = {
      id: Date.now().toString(),
      userName: "Guest Investor",
      rating: 5,
      comment: userReview,
      date: 'Just now',
      location: 'Enugu, Nigeria',
      avatar: `https://i.pravatar.cc/100?u=${Date.now()}`
    };
    setReviews([newReview, ...reviews]);
    setUserReview('');
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingProperty) return;
    const newBooking: Booking = {
      id: Date.now().toString(),
      propertyId: bookingProperty.id,
      propertyName: bookingProperty.title,
      date: (e.target as any).date.value,
      time: (e.target as any).time.value,
      userName: (e.target as any).name.value,
      contact: (e.target as any).phone.value
    };
    setBookings([...bookings, newBooking]);
    setBookingProperty(null);
    setShowBookingSuccess(true);
    setTimeout(() => setShowBookingSuccess(false), 3000);
  };

  if (appState === AppState.SPLASH) {
    return <SplashScreen onStart={handleStartExperience} />;
  }

  return (
    <div className="min-h-screen bg-[#fcfdfd] flex flex-col relative">
      {alerts.length > 0 && (
        <div className="fixed top-24 right-4 z-50 animate-in slide-in-from-right duration-500">
          <div className="bg-emerald-900 text-white p-6 rounded-3xl shadow-2xl border border-emerald-700 max-w-sm flex items-start space-x-4">
            <div className="bg-emerald-600 p-2 rounded-full"><Bell size={20} /></div>
            <div className="flex-1">
              <h5 className="font-bold text-sm mb-1">{alerts[0].title}</h5>
              <p className="text-xs text-emerald-100/70 mb-3">{alerts[0].message}</p>
              <button onClick={() => setAlerts([])} className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Dismiss</button>
            </div>
          </div>
        </div>
      )}

      {showBookingSuccess && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom duration-300">
          <div className="bg-emerald-600 text-white px-8 py-4 rounded-full shadow-2xl flex items-center space-x-3">
            <CheckCircle2 size={24} />
            <span className="font-bold">Viewing Booked!</span>
          </div>
        </div>
      )}

      <nav className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-40 px-4 py-3 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-700 p-2 rounded-xl text-white shadow-lg"><Building2 size={24} /></div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-lg md:text-xl leading-none text-emerald-950">ARIBLE</span>
              <span className="text-[9px] uppercase tracking-[0.2em] text-emerald-600 font-bold">Properties & Investment</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {!isSubscriptionActive && (
              <div className="hidden md:flex items-center space-x-2 bg-amber-50 text-amber-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-100">
                <AlertTriangle size={14} />
                <span>Subscription Expired</span>
              </div>
            )}
            <button 
              title="View Favorites"
              onClick={() => setActiveFilter('Favorites')} 
              className={`p-2 rounded-full relative transition-all active:scale-90 ${favoriteProperties.length > 0 ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:bg-gray-50'}`}
            >
              <Heart size={22} fill={favoriteProperties.length > 0 ? "currentColor" : "none"} />
              {favoriteProperties.length > 0 && <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">{favoriteProperties.length}</span>}
            </button>
            <button title="Contact Support" className="hidden sm:flex items-center space-x-2 bg-emerald-900 text-white px-6 py-2.5 rounded-full font-bold text-sm hover:bg-emerald-800 transition-all shadow-xl active:scale-95">
              <Phone size={16} /><span>Connect</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-4 pt-16 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-in fade-in slide-in-from-left duration-1000">
              <div className="inline-flex items-center space-x-3 bg-emerald-50 text-emerald-700 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest border border-emerald-100">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
                </span>
                <span>Smart Chat Assistant</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-serif font-bold text-gray-950 leading-[1.1]">Invest in <span className="text-emerald-700">Coal City</span> <br/>With Confidence.</h1>
              <p className="text-gray-500 text-lg md:text-xl max-w-xl leading-relaxed">{TAGLINE}</p>
              <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-5">
                <button 
                  title="Talk to Arible AI"
                  onClick={() => isSubscriptionActive ? setIsVoiceOpen(true) : setIsAdminOpen(true)} 
                  className={`w-full sm:w-auto flex items-center justify-center space-x-3 px-10 py-5 rounded-full font-bold shadow-2xl transition-all active:scale-95 text-lg ${isSubscriptionActive ? 'bg-emerald-700 text-white hover:bg-emerald-800 shadow-emerald-200' : 'bg-amber-600 text-white hover:bg-amber-700 shadow-amber-200'}`}
                >
                  <MessageSquare size={24} />
                  <span>{isSubscriptionActive ? 'Chat with Arible AI' : 'Renew Subscription'}</span>
                </button>
              </div>
            </div>
            <div className="relative rounded-[50px] overflow-hidden shadow-2xl hidden lg:block group">
              <img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200" alt="Main" className="w-full h-[550px] object-cover group-hover:scale-105 transition-transform duration-1000" />
              <div className="absolute inset-0 bg-emerald-950/10 group-hover:bg-transparent transition-colors duration-700" />
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-8">
            <div className="space-y-2">
              <h3 className="text-3xl md:text-5xl font-serif font-bold text-gray-900">Our Estates</h3>
              <p className="text-gray-400 font-medium">Verified listings in prime Enugu locations.</p>
            </div>
            <div className="flex bg-gray-100 p-1.5 rounded-2xl overflow-x-auto scrollbar-hide shrink-0">
              {['All', 'Lands', 'Houses', 'Investments', 'Favorites'].map((f) => (
                <button key={f} onClick={() => setActiveFilter(f)} className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${activeFilter === f ? 'bg-white shadow-md text-emerald-900' : 'text-gray-500 hover:text-emerald-600'}`}>
                  {f === 'Favorites' && <Heart size={14} className="inline mr-2" fill={activeFilter === 'Favorites' ? "currentColor" : "none"} />}
                  {f}
                </button>
              ))}
            </div>
          </div>
          <PropertyGallery 
            favoriteIds={favoriteProperties} 
            onToggleFavorite={toggleFavoriteProperty} 
            onBook={setBookingProperty} 
            activeCategory={activeFilter} 
          />
        </section>

        <section className="bg-emerald-50/30 py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
              <div className="space-y-6">
                <h3 className="text-3xl font-serif font-bold text-gray-900">Investor Reviews</h3>
                <p className="text-gray-500">Share your experience with Arible Properties.</p>
                <form onSubmit={handleAddReview} className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-4">
                  <textarea value={userReview} onChange={(e) => setUserReview(e.target.value)} placeholder="Write your review..." className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-emerald-500 h-28 resize-none shadow-inner" />
                  <button title="Post your review" type="submit" className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 active:scale-95 transition-all shadow-lg shadow-emerald-100">Submit Review</button>
                </form>
              </div>
              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-white p-8 rounded-[32px] border border-gray-50 shadow-sm hover:shadow-md transition-shadow group">
                    <div className="flex items-center space-x-4 mb-6">
                      <img src={review.avatar} className="w-12 h-12 rounded-full ring-4 ring-emerald-50 group-hover:ring-emerald-100 transition-all" alt="User" />
                      <div><p className="font-bold text-gray-900">{review.userName}</p><p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{review.location}</p></div>
                    </div>
                    <p className="text-sm text-gray-600 italic leading-relaxed">"{review.comment}"</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {bookingProperty && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="bg-emerald-900 text-white p-10 relative">
              <button title="Close Booking" onClick={() => setBookingProperty(null)} className="absolute top-8 right-8 p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
              <div className="flex justify-between items-start mb-6">
                <h4 className="text-3xl font-serif font-bold leading-tight">Schedule Viewing</h4>
              </div>
              <p className="text-emerald-100/70 text-sm">Property: <span className="text-white font-bold">{bookingProperty.title}</span></p>
            </div>
            <form onSubmit={handleBookingSubmit} className="p-10 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Date</label><input required name="date" type="date" className="w-full bg-gray-50 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none border border-transparent focus:border-emerald-500" /></div>
                <div className="space-y-1.5"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Time</label><input required name="time" type="time" className="w-full bg-gray-50 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none border border-transparent focus:border-emerald-500" /></div>
              </div>
              <div className="space-y-1.5"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Full Name</label><input required name="name" type="text" placeholder="Your Name" className="w-full bg-gray-50 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none border border-transparent focus:border-emerald-500" /></div>
              <div className="space-y-1.5"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">WhatsApp / Phone</label><input required name="phone" type="tel" placeholder="+234..." className="w-full bg-gray-50 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none border border-transparent focus:border-emerald-500" /></div>
              <button title="Submit Booking Request" type="submit" className="w-full bg-emerald-700 text-white py-4 rounded-2xl font-bold shadow-xl shadow-emerald-100 mt-4 hover:bg-emerald-800 transition-all active:scale-95">Confirm Appointment</button>
            </form>
          </div>
        </div>
      )}

      <footer className="bg-emerald-950 text-white pt-24 pb-12 px-6 md:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 border-b border-emerald-900/50 pb-16">
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="bg-emerald-600 p-2.5 rounded-xl shadow-lg shadow-emerald-900/50"><Building2 size={28} /></div>
              <span className="font-serif font-bold text-2xl uppercase tracking-tighter">ARIBLE</span>
            </div>
            <p className="text-emerald-100/50 text-sm leading-relaxed max-w-xs">Enugu's premier real estate firm, specializing in verified lands and high-yield property investment.</p>
            <div className="flex items-center space-x-4">
              <a title="Arible on Facebook" href="#" className="p-3 bg-emerald-900/50 rounded-xl hover:bg-emerald-800 transition-colors"><Facebook size={18} /></a>
              <a title="Arible on Instagram" href="#" className="p-3 bg-emerald-900/50 rounded-xl hover:bg-emerald-800 transition-colors"><Instagram size={18} /></a>
              <a title="Arible on LinkedIn" href="#" className="p-3 bg-emerald-900/50 rounded-xl hover:bg-emerald-800 transition-colors"><Linkedin size={18} /></a>
              <a title="Arible on Twitter" href="#" className="p-3 bg-emerald-900/50 rounded-xl hover:bg-emerald-800 transition-colors"><Twitter size={18} /></a>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-8 text-emerald-400 uppercase tracking-widest text-[11px]">Quick Links</h4>
            <ul className="space-y-4 text-emerald-100/60 font-medium text-sm">
              <li><a href="#" className="hover:text-emerald-400 transition-colors">About Arible</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Academy</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Our Blog</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-8 text-emerald-400 uppercase tracking-widest text-[11px]">Investment</h4>
            <ul className="space-y-4 text-emerald-100/60 font-medium text-sm">
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Property Flip</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Land Acquisition</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Commercial</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-8 text-emerald-400 uppercase tracking-widest text-[11px]">Contact</h4>
            <ul className="space-y-6 text-emerald-100/60 font-medium text-sm">
              <li className="flex items-center space-x-4 group"><div className="p-2 bg-emerald-900/50 rounded-lg group-hover:bg-emerald-800 transition-colors"><Phone size={18} className="text-emerald-500" /></div><span>+234 703 003 3559</span></li>
              <li className="flex items-center space-x-4 group"><div className="p-2 bg-emerald-900/50 rounded-lg group-hover:bg-emerald-800 transition-colors"><Mail size={18} className="text-emerald-500" /></div><span>info@aribleproperties.com</span></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 flex flex-col md:flex-row items-center justify-between text-emerald-100/30 text-[10px] font-black uppercase tracking-[0.3em]">
          <p>© {new Date().getFullYear()} {COMPANY_NAME}.</p>
          <div className="flex items-center space-x-8 mt-6 md:mt-0">
            <button title="Secure Admin Access" onClick={() => setIsAdminOpen(true)} className="flex items-center space-x-2 text-emerald-700/50 hover:text-emerald-500 transition-colors">
              <Lock size={12} /><span>Staff Login</span>
            </button>
            <a href="#" className="hover:text-emerald-400">Privacy</a>
            <a href="#" className="hover:text-emerald-400">Terms</a>
          </div>
        </div>
      </footer>

      {isVoiceOpen && <VoiceInterface onClose={() => setIsVoiceOpen(false)} />}
      {isAdminOpen && <AdminPortal onClose={() => setIsAdminOpen(false)} />}
    </div>
  );
};

export default App;
