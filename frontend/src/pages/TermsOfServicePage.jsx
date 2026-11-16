import React, { useEffect } from 'react';
import { 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Scale, 
  Store, 
  TrendingUp, 
  CloudSun, 
  ScanSearch, 
  ArrowLeft,
  Calendar,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function TermsOfServicePage() {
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-bold uppercase tracking-wider">
            <Scale className="w-4 h-4 text-blue-600" />
            <span>Platform Agreement & Usage Guidelines</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 font-display tracking-tight">
            Terms of Service
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Welcome to BeejToBaazar ("the Platform"). Please read these Terms of Service carefully before accessing or using our website, AI diagnosis tools, mandi price trackers, direct marketplace, and input store. By using BeejToBaazar, you agree to be bound by these terms.
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200 space-y-8 text-slate-700 text-sm sm:text-base leading-relaxed">
          
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950 font-display flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center shrink-0">1</span>
              <span>Acceptance of Terms</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              By accessing or creating an account on BeejToBaazar, you confirm that you are at least 18 years of age and agree to comply with and be bound by these Terms of Service. If you do not agree with any portion of these terms, you should discontinue using the platform.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950 font-display flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center shrink-0">2</span>
              <span>About BeejToBaazar Services</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              BeejToBaazar is a comprehensive agricultural technology platform offering:
            </p>
            <ul className="space-y-1.5 text-xs sm:text-sm list-disc pl-5 text-slate-600">
              <li><strong>AI Crop Doctor:</strong> Image-based leaf disease scanning and preliminary agronomic treatment insights.</li>
              <li><strong>Live APMC Mandi Rates:</strong> Daily auction price movements and 30-day commodity trends across Indian agricultural markets.</li>
              <li><strong>Direct Farmer Marketplace:</strong> A direct listing portal connecting farmers with buyers with 0% middleman platform fees.</li>
              <li><strong>Agro-Weather Advisory:</strong> Weather summaries, precipitation probability, and spraying condition indicators.</li>
              <li><strong>Agronomy Knowledge & Video Guides:</strong> Educational articles and masterclasses on cultivation and government schemes.</li>
              <li><strong>Certified Agri-Store:</strong> Direct purchasing of certified bio-fungicides, micronutrients, sticky traps, and seeds.</li>
            </ul>
          </section>

          <hr className="border-slate-100" />

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950 font-display flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center shrink-0">3</span>
              <span>User Accounts & Information Accuracy</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Users are responsible for providing authentic mobile numbers and farm details. You are responsible for maintaining the confidentiality of your credentials and account sessions.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950 font-display flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center shrink-0">4</span>
              <span>Direct Farmer Marketplace Terms</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              The marketplace provides an open communication and listing bridge between agricultural producers and bulk buyers:
            </p>
            <div className="space-y-2 text-xs sm:text-sm text-slate-600">
              <p>• <strong>Peer-to-Peer Transactions:</strong> Negotiations, grain quality verification, weighment, dispatch, and final payments occur directly between farmers and buyers.</p>
              <p>• <strong>Accurate Representation:</strong> Sellers must accurately describe commodity variety, moisture content, quantity, and quality parameters.</p>
              <p>• <strong>No Middleman Deductions:</strong> BeejToBaazar does not charge middleman transaction commissions on direct crop listings.</p>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950 font-display flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center shrink-0">5</span>
              <span>Agri-Store Products & Pricing</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              All crop protection inputs, bio-fertilizers, and seeds displayed in the store are listed with transparent prices, pack sizes, and manufacturer guidelines. Users should review product dosage instructions prior to application.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950 font-display flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center shrink-0">6</span>
              <span>Live Mandi Price Disclaimer</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Market rates displayed on BeejToBaazar represent modal auction prices collected from APMC mandi market feeds. Actual spot auction rates can fluctuate throughout the trading day based on crop lot quality, daily arrivals, and moisture levels.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950 font-display flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center shrink-0">7</span>
              <span>Weather & Advisory Information</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Weather forecasts, humidity estimates, and spray advisories are provided as planning aids. Because localized micro-climates can change rapidly, farmers should observe immediate field conditions before spraying or harvesting.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 8 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950 font-display flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center shrink-0">8</span>
              <span>AI Crop Disease Diagnosis & Safety</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              AI crop disease scanning is an informational decision-support tool. For complete guidelines on probabilistic accuracy, image quality limitations, chemical safety, and agronomy expert consultation, please review our dedicated <button onClick={() => setActiveTab('ai-safety-policy')} className="text-blue-600 font-bold underline hover:text-blue-700">AI Safety Policy</button>.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 9 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950 font-display flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center shrink-0">9</span>
              <span>Prohibited Activities</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Users agree not to:
            </p>
            <ul className="space-y-1 text-xs sm:text-sm list-disc pl-5 text-slate-600">
              <li>Post fraudulent, deceptive, or non-existent crop lots on the Marketplace.</li>
              <li>Impersonate other farmers, buyers, or agricultural institutions.</li>
              <li>Attempt to disrupt platform security, inject malicious code, or scrape proprietary datasets.</li>
            </ul>
          </section>

          <hr className="border-slate-100" />

          {/* Section 10 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950 font-display flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center shrink-0">10</span>
              <span>Limitation of Liability & Disclaimers</span>
            </h2>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
              <p>
                BeejToBaazar and its tools are provided on an "as is" and "as available" basis. While we strive for high reliability and agricultural accuracy, we do not guarantee specific crop yields, pest eradication, financial gains from mandi trades, or uninterrupted service uptime.
              </p>
              <p>
                In no event shall BeejToBaazar be liable for any indirect, incidental, or consequential losses arising from the use of market data, weather advisories, or agricultural remedies.
              </p>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Section 11 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-950 font-display flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center shrink-0">11</span>
              <span>Contact & Support</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              For questions regarding these Terms of Service or marketplace guidelines, please reach out via the official portal or contact the Kisan Call Centre (Toll-Free 1800-180-1551).
            </p>
          </section>

        </div>

      </div>
    </div>
  );
}
