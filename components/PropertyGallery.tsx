
import React, { useState, useMemo } from 'react';
import { MapPin, Bed, Bath, Heart, Calendar, CheckCircle2, Search, Filter, SlidersHorizontal, ChevronDown, X, Sparkles } from 'lucide-react';
import { MOCK_PROPERTIES } from '../constants';
import { Property } from '../types';

interface PropertyGalleryProps {
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  onBook: (property: Property) => void;
  activeCategory?: string;
}

const PropertyGallery: React.FC<PropertyGalleryProps> = ({ favoriteIds, onToggleFavorite, onBook, activeCategory = 'All' }) => {
  const [justFavorited, setJustFavorited] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Advanced Filter States
  const [bedsFilter, setBedsFilter] = useState<number | 'any'>('any');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200000000]);
  const [propertyType, setPropertyType] = useState<'all' | 'sale' | 'rent'>('all');

  const parsePrice = (priceStr: string): number => {
    return parseInt(priceStr.replace(/[^0-9]/g, '')) || 0;
  };

  const filteredProperties = useMemo(() => {
    return MOCK_PROPERTIES.filter(p => {
      // Category Filter
      if (activeCategory === 'Lands' && p.beds !== 0) return false;
      if (activeCategory === 'Houses' && p.beds === 0) return false;
      if (activeCategory === 'Investments' && !p.title.toLowerCase().includes('investment') && !p.title.toLowerCase().includes('flip')) return false;
      if (activeCategory === 'Favorites' && !favoriteIds.includes(p.id)) return false;

      // Search Filter
      const searchMatch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.location.toLowerCase().includes(searchTerm.toLowerCase());
      if (!searchMatch) return false;

      // Advanced Filters
      if (propertyType !== 'all' && p.type !== propertyType) return false;
      if (bedsFilter !== 'any') {
          if (bedsFilter === 3 && p.beds < 3) return false;
          if (bedsFilter !== 3 && p.beds !== bedsFilter) return false;
      }
      const price = parsePrice(p.price);
      if (price < priceRange[0] || price > priceRange[1]) return false;

      return true;
    });
  }, [searchTerm, activeCategory, favoriteIds, bedsFilter, priceRange, propertyType]);

  const handleFavorite = (id: string) => {
    const isNewFav = !favoriteIds.includes(id);
    onToggleFavorite(id);
    if (isNewFav) {
      setJustFavorited(id);
      setTimeout(() => setJustFavorited(null), 1500);
    }
  };

  const resetFilters = () => {
    setBedsFilter('any');
    setPriceRange([0, 200000000]);
    setPropertyType('all');
    setSearchTerm('');
  };

  return (
    <div className="space-y-8 px-4">
      {/* Search and Advanced Filter Bar */}
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-600 transition-colors" size={20} />
            <input 
              type="text"
              placeholder="Search by title or location (e.g. Centenary City)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[20px] py-4 pl-12 pr-6 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm outline-none"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center justify-center space-x-2 px-6 py-4 rounded-[20px] font-bold text-sm transition-all border ${
                showFilters ? 'bg-emerald-900 text-white border-emerald-900' : 'bg-white text-gray-700 border-gray-200 hover:border-emerald-200 shadow-sm'
            }`}
          >
            <SlidersHorizontal size={18} />
            <span>Filters</span>
          </button>
        </div>

        {/* Expandable Advanced Filters */}
        {showFilters && (
          <div className="bg-white border border-gray-100 rounded-[32px] p-6 shadow-xl animate-in slide-in-from-top-4 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Property Type</label>
                <div className="flex bg-gray-50 p-1 rounded-xl">
                    {['all', 'sale', 'rent'].map((t) => (
                        <button 
                            key={t}
                            onClick={() => setPropertyType(t as any)}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg capitalize transition-all ${propertyType === t ? 'bg-white text-emerald-900 shadow-sm' : 'text-gray-400'}`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Bedrooms</label>
                <div className="flex bg-gray-50 p-1 rounded-xl">
                    {['any', 1, 2, 3].map((b) => (
                        <button 
                            key={b}
                            onClick={() => setBedsFilter(b as any)}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${bedsFilter === b ? 'bg-white text-emerald-900 shadow-sm' : 'text-gray-400'}`}
                        >
                            {b === 3 ? '3+' : b === 'any' ? 'Any' : b}
                        </button>
                    ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Price Range</label>
                    <span className="text-[10px] font-bold text-emerald-600">Max ₦{(priceRange[1]/1000000).toFixed(0)}M</span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="200000000" 
                    step="5000000"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                    className="w-full accent-emerald-600 h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-gray-50 flex justify-end">
                <button onClick={resetFilters} className="text-xs font-bold text-gray-400 hover:text-red-500 transition-colors flex items-center space-x-1">
                    <X size={14} /> <span>Clear All Filters</span>
                </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredProperties.length > 0 ? (
          filteredProperties.map((property) => {
            const isFavorite = favoriteIds.includes(property.id);
            return (
              <div 
                key={property.id} 
                className="group bg-white rounded-[32px] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 relative flex flex-col animate-in fade-in zoom-in-95 duration-500"
              >
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={property.image} 
                    alt={property.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="bg-emerald-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
                      {property.type}
                    </span>
                    {property.beds === 0 && (
                      <span className="bg-amber-500 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
                        Land
                      </span>
                    )}
                  </div>

                  <button 
                    title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                    onClick={(e) => {
                      e.preventDefault();
                      handleFavorite(property.id);
                    }}
                    className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-md transition-all duration-300 transform hover:scale-110 ${
                      isFavorite ? 'bg-red-500 text-white shadow-red-200' : 'bg-white/80 text-gray-800 hover:bg-white shadow-lg'
                    }`}
                  >
                    <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
                  </button>
                  
                  {justFavorited === property.id && (
                    <div className="absolute inset-0 bg-emerald-600/90 backdrop-blur-sm flex items-center justify-center animate-in fade-in zoom-in duration-300 z-10">
                      <div className="flex flex-col items-center text-white scale-animation">
                        <CheckCircle2 size={56} className="mb-2" />
                        <span className="font-black text-xl uppercase tracking-widest">Favorited!</span>
                      </div>
                    </div>
                  )}

                  <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                    <span className="text-white font-black text-xl drop-shadow-lg">{property.price}</span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center text-emerald-600 mb-2" title="Property Location">
                    <MapPin size={14} className="mr-1.5 shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-wider truncate">{property.location}</span>
                  </div>
                  
                  <h4 className="text-gray-950 font-serif font-bold text-xl mb-4 line-clamp-2 leading-snug group-hover:text-emerald-800 transition-colors">
                    {property.title}
                  </h4>

                  <div className="flex items-center gap-6 text-gray-400 mb-8 mt-auto">
                    {property.beds > 0 ? (
                      <>
                        <div className="flex items-center group/icon" title={`${property.beds} Bedrooms`}>
                          <div className="p-2 bg-gray-50 rounded-xl group-hover/icon:bg-emerald-50 group-hover/icon:text-emerald-600 transition-colors">
                            <Bed size={18} />
                          </div>
                          <span className="ml-2 text-xs font-bold text-gray-600">{property.beds}</span>
                        </div>
                        <div className="flex items-center group/icon" title={`${property.baths} Bathrooms`}>
                          <div className="p-2 bg-gray-50 rounded-xl group-hover/icon:bg-emerald-50 group-hover/icon:text-emerald-600 transition-colors">
                            <Bath size={18} />
                          </div>
                          <span className="ml-2 text-xs font-bold text-gray-600">{property.baths}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center p-2 bg-emerald-50 rounded-xl text-emerald-700 w-full justify-center">
                        {/* Fix: Sparkles component was correctly imported above */}
                        <Sparkles size={14} className="mr-2" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Verified C of O Land</span>
                      </div>
                    )}
                  </div>

                  <button 
                    title="Schedule a visit"
                    onClick={() => onBook(property)}
                    className="w-full flex items-center justify-center space-x-3 bg-gray-900 text-white py-4 rounded-2xl text-sm font-bold hover:bg-emerald-700 transition-all shadow-lg active:scale-95 overflow-hidden relative group/btn"
                  >
                    <Calendar size={18} />
                    <span>Book Private Viewing</span>
                    <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-32 text-center animate-in fade-in duration-500">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                <Search size={40} />
            </div>
            <h4 className="text-2xl font-serif font-bold text-gray-900 mb-2">No matching properties</h4>
            <p className="text-gray-500 max-w-xs mx-auto">Try adjusting your filters or search terms to find what you're looking for.</p>
            <button onClick={resetFilters} className="mt-8 text-emerald-600 font-bold underline">Reset all filters</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyGallery;
