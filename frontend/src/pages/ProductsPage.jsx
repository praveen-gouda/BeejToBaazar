import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Filter, 
  Star, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  X, 
  Info,
  Truck,
  Droplets
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getProducts } from '../api/client';

export default function ProductsPage() {
  const { addToCart, showToast } = useAuth();
  
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTargetDisease, setSelectedTargetDisease] = useState('All');
  const [search, setSearch] = useState('');
  const [activeProduct, setActiveProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const diseaseFilters = [
    'All',
    'Early Blight',
    'Late Blight',
    'Yellow Leaf Curl Virus',
    'Rice Blast',
    'Apple Scab',
    'Rust'
  ];

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, selectedTargetDisease]);

  useEffect(() => {
    if (activeProduct) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setActiveProduct(null);
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [activeProduct]);

  async function fetchProducts() {
    setLoading(true);
    try {
      const res = await getProducts({
        category: selectedCategory,
        targetDisease: selectedTargetDisease !== 'All' ? selectedTargetDisease : '',
        search
      });
      if (res.success) {
        setProducts(res.products);
        if (res.categories) setCategories(res.categories);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-agri-100 text-agri-900 text-xs font-bold uppercase tracking-wider mb-2">
            <ShoppingBag className="w-3.5 h-3.5 text-agri-600" />
            <span>Certified Kisan Input Store</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 font-display tracking-tight">
            Bio-Fungicides, Fertilizers & Seeds
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm mt-1">
            Genuine certified agricultural medicines, organic bio-control solutions, and nutrients with direct farm delivery.
          </p>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xl border border-slate-200 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name (Kavach, Ridomil), active ingredient (Chlorothalonil, Trichoderma)..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-agri-500 focus:outline-none bg-slate-50/50"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs sm:text-sm transition"
          >
            Search Store
          </button>
        </form>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                selectedCategory === cat
                  ? 'bg-agri-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Target Disease Quick Filter */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-bold text-slate-500 mr-1">Filter by Cured Disease:</span>
          {diseaseFilters.map((df) => (
            <button
              key={df}
              onClick={() => setSelectedTargetDisease(df)}
              className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition ${
                selectedTargetDisease === df
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {df}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((prod) => (
          <div
            key={prod.id}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-xl transition group"
          >
            <div>
              {/* Product Image */}
              <div 
                onClick={() => setActiveProduct(prod)}
                className="relative aspect-square bg-white p-3 border-b border-slate-100 overflow-hidden cursor-pointer flex items-center justify-center"
              >
                <img
                  src={prod.image}
                  alt={`${prod.name} (${prod.activeIngredient}) - ${prod.packSize} agricultural input`}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 bg-amber-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-sm">
                  {prod.discount}
                </span>
                <span className="absolute bottom-3 left-3 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-sm">
                  {prod.packSize}
                </span>
              </div>

              {/* Product Info */}
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-agri-700 uppercase tracking-wider">
                    {prod.subcategory || prod.category}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{prod.rating}</span>
                  </div>
                </div>

                <h3 
                  onClick={() => setActiveProduct(prod)}
                  className="text-xs sm:text-sm font-bold text-slate-950 line-clamp-2 cursor-pointer hover:text-agri-700 transition"
                >
                  {prod.name}
                </h3>

                <p className="text-[11px] text-slate-500 line-clamp-1 font-mono">
                  {prod.activeIngredient}
                </p>

                <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                  {prod.description}
                </p>
              </div>
            </div>

            {/* Price & Add to Cart */}
            <div className="p-5 pt-0">
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-base font-black text-slate-950 font-display">
                    ₹{prod.price}
                  </span>
                  <span className="text-xs text-slate-400 line-through ml-2 font-medium">
                    ₹{prod.originalPrice}
                  </span>
                </div>
                <button
                  onClick={() => addToCart(prod)}
                  className="px-4 py-2 rounded-xl bg-agri-600 hover:bg-agri-700 text-white text-xs font-bold transition shadow-sm"
                >
                  + Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* PRODUCT QUICKVIEW MODAL */}
      {activeProduct && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveProduct(null);
          }}
        >
          <div 
            className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between p-5 sm:p-6 border-b border-slate-100 bg-white/95 backdrop-blur-md shrink-0 z-10">
              <div className="pr-4">
                <span className="text-[10px] font-bold text-agri-700 uppercase tracking-wider bg-agri-50 px-2.5 py-1 rounded-full border border-agri-100">
                  {activeProduct.category}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-950 font-display mt-2 leading-tight">
                  {activeProduct.name}
                </h2>
                <p className="text-xs text-slate-500 font-mono mt-1">
                  Brand: <strong>{activeProduct.brand}</strong> • {activeProduct.activeIngredient}
                </p>
              </div>
              <button
                onClick={() => setActiveProduct(null)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition shrink-0"
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-5 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                <div className="aspect-square rounded-2xl overflow-hidden bg-white p-4 border border-slate-200 flex items-center justify-center">
                  <img
                    src={activeProduct.image}
                    alt={`${activeProduct.name} manufactured by ${activeProduct.brand}`}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">Special Kisan Price:</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-emerald-700 font-display">
                        ₹{activeProduct.price}
                      </span>
                      <span className="text-sm text-slate-400 line-through">
                        ₹{activeProduct.originalPrice}
                      </span>
                      <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                        {activeProduct.discount}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <Droplets className="w-4 h-4 text-agri-600" />
                      <span>Recommended Dosage & Application:</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed font-medium">
                      {activeProduct.dosage}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-800 block">Target Plant Diseases Cured:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProduct.targetDiseases?.map((td, i) => (
                        <span key={i} className="text-[10px] font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200 px-2 py-0.5 rounded-md">
                          ✓ {td}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      addToCart(activeProduct);
                      setActiveProduct(null);
                    }}
                    className="w-full py-3.5 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs transition shadow-glow flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add {activeProduct.packSize} to Cart</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
