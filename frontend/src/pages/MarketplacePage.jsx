import React, { useState, useEffect } from 'react';
import { 
  Store, 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Phone, 
  MessageSquare, 
  CheckCircle2, 
  Sparkles, 
  Calendar, 
  X, 
  Layers, 
  Upload, 
  Tag, 
  ArrowRight,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getCropListings, createCropListing, submitCropInquiry } from '../api/client';

export default function MarketplacePage() {
  const { user, showToast } = useAuth();
  
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [organicOnly, setOrganicOnly] = useState(false);

  // Post Listing Modal
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    cropName: '',
    variety: '',
    category: 'Vegetables',
    quantity: '',
    unit: 'Quintals',
    pricePerUnit: '',
    isNegotiable: true,
    isOrganic: false,
    qualityGrade: 'Grade A Premium',
    harvestDate: new Date().toISOString().split('T')[0],
    location: user?.location || 'Nashik, Maharashtra',
    pincode: '422003',
    description: '',
    imageUrl: '/images/fresh-tomato-harvest.jpg',
    farmerName: user?.name || 'Kisan',
    farmerPhone: user?.mobile || '+91 98234 56789'
  });

  // Buyer Inquiry Modal
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [activeListing, setActiveListing] = useState(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [quantityNeeded, setQuantityNeeded] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [whatsAppLink, setWhatsAppLink] = useState('');

  const categories = ['All', 'Cereals', 'Vegetables', 'Spices', 'Oilseeds', 'Fibers'];

  useEffect(() => {
    fetchListings();
  }, [selectedCategory, organicOnly]);

  async function fetchListings() {
    setLoading(true);
    try {
      const res = await getCropListings({
        search,
        category: selectedCategory,
        isOrganic: organicOnly ? 'true' : ''
      });
      if (res.success) {
        setListings(res.listings);
      }
    } catch (err) {
      console.error('Failed to load crop listings:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchListings();
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    if (!formData.cropName || !formData.quantity || !formData.pricePerUnit) {
      showToast('Please fill all required harvest fields.', 'warning');
      return;
    }

    try {
      const res = await createCropListing(formData);
      if (res.success) {
        showToast('Harvest listed successfully! Buyers can now contact you.', 'success');
        setPostModalOpen(false);
        fetchListings();
        // Reset
        setFormData({
          cropName: '',
          variety: '',
          category: 'Vegetables',
          quantity: '',
          unit: 'Quintals',
          pricePerUnit: '',
          isNegotiable: true,
          isOrganic: false,
          qualityGrade: 'Grade A Premium',
          harvestDate: new Date().toISOString().split('T')[0],
          location: user?.location || 'Nashik, Maharashtra',
          pincode: '422003',
          description: '',
          imageUrl: '/images/fresh-tomato-harvest.jpg',
          farmerName: user?.name || 'Kisan',
          farmerPhone: user?.mobile || '+91 98234 56789'
        });
      }
    } catch (err) {
      showToast('Failed to post listing.', 'warning');
    }
  };

  const openInquiry = (listing) => {
    setActiveListing(listing);
    setOfferPrice(listing.pricePerUnit);
    setQuantityNeeded(listing.quantity);
    setInquiryModalOpen(true);
    setWhatsAppLink('');
  };

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    if (!buyerPhone || !buyerName) {
      showToast('Please provide your name and contact number.', 'warning');
      return;
    }

    try {
      const res = await submitCropInquiry(activeListing.id, {
        buyerName,
        buyerPhone,
        offerPrice,
        quantityNeeded,
        message: inquiryMessage
      });

      if (res.success) {
        showToast(res.message, 'success');
        setWhatsAppLink(res.whatsAppLink);
      }
    } catch (err) {
      showToast('Inquiry submission failed.', 'warning');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-bold uppercase tracking-wider mb-2">
            <Store className="w-3.5 h-3.5 text-blue-600" />
            <span>Direct Kisan Mandi (0% Middleman Fees)</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 font-display tracking-tight">
            Farmer Crop Marketplace
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm mt-1">
            Connect directly with wholesale buyers, flour millers, exporters, and retail food processors.
          </p>
        </div>

        <button
          onClick={() => setPostModalOpen(true)}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-agri-600 to-emerald-600 hover:from-agri-700 hover:to-emerald-700 text-white font-extrabold text-sm transition shadow-glow self-start md:self-auto"
        >
          <Plus className="w-5 h-5" />
          <span>Post New Crop Harvest</span>
        </button>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xl border border-slate-200 space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by crop name (Sharbati Wheat, Basmati Rice, Tomatoes), variety, or location..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50/50"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition"
          >
            Search Crops
          </button>
        </form>

        {/* Category Tabs & Organic Switch */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-slate-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
            <input
              type="checkbox"
              checked={organicOnly}
              onChange={(e) => setOrganicOnly(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span>🌿 100% Organic Harvest Only</span>
          </label>
        </div>
      </div>

      {/* Crop Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {listings.map((listing) => (
          <div
            key={listing.id}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-xl transition group"
          >
            <div>
              {/* Image & Badges */}
              <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                <img
                  src={listing.images[0]}
                  alt={`${listing.cropName} (${listing.variety}) harvested fresh in ${listing.location}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <span className="bg-slate-900/85 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-sm">
                    {listing.category}
                  </span>
                  {listing.isOrganic && (
                    <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
                      🌿 Organic
                    </span>
                  )}
                </div>
                <span className="absolute bottom-3 right-3 bg-white/95 text-slate-900 text-xs font-extrabold px-2.5 py-1 rounded-xl shadow-md">
                  {listing.quantity} {listing.unit}
                </span>
              </div>

              {/* Details */}
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-950 font-display tracking-normal">
                      {listing.cropName}
                    </h3>
                    <p className="text-xs text-slate-600 font-medium">
                      Variety: <strong className="text-slate-900 font-semibold">{listing.variety}</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-extrabold text-emerald-700 font-display tabular-nums tracking-normal">
                      ₹{listing.pricePerUnit}
                    </span>
                    <span className="text-[10px] text-slate-600 block font-semibold">
                      per {listing.unit.replace('s', '')}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  {listing.description}
                </p>

                <div className="space-y-1 text-xs text-slate-500">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {listing.location}
                    </span>
                    <span className="text-[11px] text-slate-400">{listing.postedDate}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                    <span>Farmer: <strong>{listing.farmerName}</strong></span>
                    <span className="text-emerald-600 font-semibold">✓ Verified Farm Gate</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="p-5 pt-0">
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${listing.farmerPhone.replace(/[^0-9+]/g, '')}`}
                  className="py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-agri-600" />
                  <span>Call Farmer</span>
                </a>
                <button
                  onClick={() => openInquiry(listing)}
                  className="py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Send Offer</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* POST NEW CROP HARVEST MODAL */}
      {postModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-950 font-display">
                  List Your Crop Harvest for Sale
                </h3>
                <p className="text-xs text-slate-500">
                  Direct connection with wholesale buyers across India. Zero commissions.
                </p>
              </div>
              <button onClick={() => setPostModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Crop Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.cropName}
                    onChange={(e) => setFormData({ ...formData, cropName: e.target.value })}
                    placeholder="e.g., Sharbati Wheat, Red Onion, Tomato"
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Crop Variety</label>
                  <input
                    type="text"
                    value={formData.variety}
                    onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                    placeholder="e.g., Pusa 1121, Seminis Hybrid, Desi"
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
                  >
                    <option value="Vegetables">Vegetables</option>
                    <option value="Cereals">Cereals</option>
                    <option value="Spices">Spices</option>
                    <option value="Oilseeds">Oilseeds</option>
                    <option value="Fibers">Fibers</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Quantity *</label>
                  <input
                    type="number"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    placeholder="e.g., 100"
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Expected Price (₹/Quintal) *</label>
                  <input
                    type="number"
                    required
                    value={formData.pricePerUnit}
                    onChange={(e) => setFormData({ ...formData, pricePerUnit: e.target.value })}
                    placeholder="e.g., 2800"
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Farm Location / Village *</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., Sehore, Madhya Pradesh"
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Contact Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.farmerPhone}
                    onChange={(e) => setFormData({ ...formData, farmerPhone: e.target.value })}
                    placeholder="+91 98234 56789"
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Crop Description & Packing</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="Mention quality grade, moisture percentage, bagging details, and pickup readiness..."
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.isOrganic}
                    onChange={(e) => setFormData({ ...formData, isOrganic: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>100% Naturally / Organically Grown</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.isNegotiable}
                    onChange={(e) => setFormData({ ...formData, isNegotiable: e.target.checked })}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>Price is Negotiable</span>
                </label>
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPostModalOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-agri-600 to-emerald-600 hover:from-agri-700 hover:to-emerald-700 text-white font-bold text-xs transition shadow-glow"
                >
                  Publish Harvest Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BUYER INQUIRY MODAL */}
      {inquiryModalOpen && activeListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 font-display">
                  Send Purchase Offer to Farmer
                </h3>
                <p className="text-xs text-slate-500">{activeListing.cropName} ({activeListing.variety})</p>
              </div>
              <button onClick={() => setInquiryModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {whatsAppLink ? (
              <div className="text-center p-6 space-y-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-slate-900 text-base">
                  Inquiry Transmitted Successfully!
                </h4>
                <p className="text-xs text-slate-600">
                  Connect immediately on WhatsApp to finalize payment & logistics:
                </p>
                <a
                  href={whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-glow"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Open WhatsApp Direct Chat with Farmer</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ) : (
              <form onSubmit={handleSendInquiry} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Your Full Name / Business Name *</label>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="e.g., Agro Traders / Ramesh"
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Your Contact Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="+91 98234 56789"
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Offer Price (₹/Qtl)</label>
                    <input
                      type="number"
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(e.target.value)}
                      placeholder={activeListing.pricePerUnit}
                      className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Quantity Needed</label>
                    <input
                      type="number"
                      value={quantityNeeded}
                      onChange={(e) => setQuantityNeeded(e.target.value)}
                      placeholder={activeListing.quantity}
                      className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Message / Pickup Notes</label>
                  <textarea
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    rows={2}
                    placeholder="We can arrange truck pickup from farm gate this Friday..."
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-sm"
                >
                  Send Direct Offer to Farmer
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
