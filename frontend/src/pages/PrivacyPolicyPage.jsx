import React, { useEffect } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Eye, 
  Database, 
  UserCheck, 
  Smartphone, 
  Camera, 
  Store, 
  HelpCircle, 
  ArrowLeft,
  Calendar,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PrivacyPolicyPage() {
  const { setActiveTab } = useAuth();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 py-8 md:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Back Navigation Bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setActiveTab('home')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-bold hover:bg-slate-50 hover:text-agri-700 transition shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Calendar className="w-3.5 h-3.5 text-agri-600" />
            Last Updated: August 25, 2026
          </span>
        </div>

        {/* Header Hero Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Kisan Data Protection & Transparency</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 font-display tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            BeejToBaazar ("we", "our", or "the Platform") is committed to protecting the privacy, identity, and agricultural information of Indian farmers, growers, and buyers. This policy explains how we collect, use, store, and protect your data across our AI diagnostics, mandi market intelligence, marketplace, and agri-store services.
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200 space-y-10 text-slate-700 text-sm sm:text-base leading-relaxed">
          
          {/* Section 1 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-agri-100 text-agri-800 text-xs font-black flex items-center justify-center shrink-0">1</span>
              <span>Information We Collect</span>
            </h2>
            <p>
              We only collect information necessary to provide agricultural advisory, AI disease diagnosis, direct marketplace connections, and certified input fulfillment. Specifically, this includes:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                  <Smartphone className="w-4 h-4 text-agri-600" />
                  <span>Account & Profile Details</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Farmer name, 10-digit Indian mobile number (used for authentication), village, district, state, land acreage, soil type, primary cultivated crops (e.g., Wheat, Tomato, Soybean), and irrigation method.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                  <Camera className="w-4 h-4 text-agri-600" />
                  <span>Uploaded Crop Leaf Images</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Photographs of crop leaves or foliage uploaded via camera or file selection to the AI Disease Scanner for instant visual pathogen detection.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                  <Store className="w-4 h-4 text-agri-600" />
                  <span>Marketplace Listings & Trade Data</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Crop commodity, harvest quantity (in quintals/kg), asking price, harvest dates, mandi location, and contact mobile numbers voluntarily provided for buyer inquiries.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                  <Database className="w-4 h-4 text-agri-600" />
                  <span>Agri-Store Cart & Orders</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Selected certified bio-fungicides, micronutrients, seed products, delivery addresses, and local cart state stored to facilitate farm gate delivery.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1 mt-3">
              <strong className="block font-bold">Local Storage & Cookies:</strong>
              <p>
                We use browser local storage (<code className="font-mono bg-amber-100/80 px-1 py-0.5 rounded">beej_auth_token</code>, <code className="font-mono bg-amber-100/80 px-1 py-0.5 rounded">beej_user</code>, <code className="font-mono bg-amber-100/80 px-1 py-0.5 rounded">beej_cart</code>, <code className="font-mono bg-amber-100/80 px-1 py-0.5 rounded">beej_lang</code>) solely to preserve your login session, active cart, and vernacular language preferences (English, Hindi, Kannada, Telugu, Marathi). We do not use third-party advertising tracking cookies.
              </p>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Section 2 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-agri-100 text-agri-800 text-xs font-black flex items-center justify-center shrink-0">2</span>
              <span>How We Use Your Information</span>
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm list-disc pl-5 text-slate-600">
              <li><strong>AI Crop Diagnostics:</strong> Processing leaf images through computer vision models to provide instant preliminary disease classifications and organic/chemical remedy recommendations.</li>
              <li><strong>Marketplace Facilitation:</strong> Publishing farmer harvest listings so verified millers, bulk traders, and buyers can connect directly with zero middleman commissions.</li>
              <li><strong>Hyper-Local Weather & Mandi Advisories:</strong> Customizing APMC mandi price tickers and spraying alerts according to your district and state.</li>
              <li><strong>Fulfillment & Kisan Support:</strong> Processing orders from the certified Agri-Store and providing customer service assistance.</li>
            </ul>
          </section>

          <hr className="border-slate-100" />

          {/* Section 3 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-agri-100 text-agri-800 text-xs font-black flex items-center justify-center shrink-0">3</span>
              <span>Information Sharing & Disclosure</span>
            </h2>
            <p>
              We respect your privacy and adhere to strict principles regarding data disclosure:
            </p>
            <div className="space-y-2 text-xs sm:text-sm text-slate-600">
              <p>• <strong>No Data Selling:</strong> We do NOT sell, rent, monetize, or trade farmer personal or farm records to third-party advertisers or data brokers.</p>
              <p>• <strong>Direct Marketplace Communication:</strong> When you list a harvest for sale on the Marketplace, the contact phone number and location you specify are made visible to interested buyers to allow direct price negotiations.</p>
              <p>• <strong>Logistics Partners:</strong> For Agri-Store purchases, your shipping address and contact number are shared with delivery partners solely to complete farm gate delivery.</p>
              <p>• <strong>Legal Obligations:</strong> We may disclose information only if required by applicable Indian laws, judicial proceedings, or lawful governmental requests.</p>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Section 4 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-agri-100 text-agri-800 text-xs font-black flex items-center justify-center shrink-0">4</span>
              <span>Data Security & Storage</span>
            </h2>
            <p>
              We employ standard administrative and technical safeguards including encrypted transport protocols (HTTPS/TLS) and secure JSON Web Token (JWT) session validation. Access to backend systems is restricted to authorized personnel.
            </p>
            <p className="text-xs sm:text-sm text-slate-600">
              Your profile data and active marketplace listings remain active until modified or deleted by you. Uploaded leaf images are processed to extract symptom characteristics for the active diagnostic session.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 5 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-agri-100 text-agri-800 text-xs font-black flex items-center justify-center shrink-0">5</span>
              <span>Farmer Rights & Account Control</span>
            </h2>
            <p>
              Every user on BeejToBaazar retains full control over their personal information:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm list-disc pl-5 text-slate-600">
              <li><strong>View & Update:</strong> Modify your farm profile, crop selections, and contact info at any time through the "My Farm" dashboard.</li>
              <li><strong>Delete Listings:</strong> Remove or update active harvest listings as soon as your lot is traded.</li>
              <li><strong>Account Deletion:</strong> Request full removal of your account, contact records, and listings by contacting our support team.</li>
            </ul>
          </section>

          <hr className="border-slate-100" />

          {/* Section 6 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-agri-100 text-agri-800 text-xs font-black flex items-center justify-center shrink-0">6</span>
              <span>Contact & Support</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              If you have any questions, concerns, or requests regarding this Privacy Policy or how your data is handled, please contact:
            </p>
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm space-y-2 text-slate-800">
              <p><strong>BeejToBaazar Kisan Privacy & Support Desk</strong></p>
              <p>Government Kisan Call Centre Helpline (Toll-Free): <strong>1800-180-1551</strong> (6:00 AM – 10:00 PM IST)</p>
              <p>Platform Support: Available via the official BeejToBaazar Portal</p>
            </div>
          </section>

        </div>

      </div>
    </div>
  );
}
