import React, { useEffect } from 'react';
import { 
  Sparkles, 
  AlertTriangle, 
  ShieldCheck, 
  ScanSearch, 
  CheckCircle2, 
  Info, 
  HelpCircle, 
  Camera, 
  FlaskConical, 
  UserCheck, 
  ArrowLeft,
  Calendar,
  Layers,
  PhoneCall
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AiSafetyPolicyPage() {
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-900 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span>Responsible Agronomy AI & Safety Standards</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 font-display tracking-tight">
            AI Safety & Diagnostic Disclaimer Policy
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            BeejToBaazar incorporates computer vision artificial intelligence to assist Indian farmers with early crop disease detection. This policy outlines how our AI engine operates, its probabilistic nature, critical safety precautions for chemical applications, and the vital role of human agronomic oversight.
          </p>
        </div>

        {/* Highlighted Warning Callout */}
        <div className="p-6 rounded-3xl bg-amber-50 border border-amber-300/80 shadow-md space-y-3">
          <div className="flex items-center gap-2.5 text-amber-900 font-bold text-base">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
            <span>Critical Advisory for Farmers</span>
          </div>
          <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
            AI crop disease predictions are <strong>decision-support estimates</strong>, NOT guaranteed botanical diagnoses. Always cross-examine symptoms with qualified agricultural extension officers (KVKs), university agronomists, or the Kisan Call Centre (<strong>1800-180-1551</strong>) before executing high-cost chemical interventions.
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200 space-y-10 text-slate-700 text-sm sm:text-base leading-relaxed">
          
          {/* Section 1 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 text-xs font-black flex items-center justify-center shrink-0">1</span>
              <span>How the AI Disease Scanner Works</span>
            </h2>
            <p>
              The BeejToBaazar AI Crop Doctor analyzes digital images of crop leaves to detect visual patterns, chlorosis, necrotic lesion margins, concentric target rings, and fungal sporulation across 38+ plant diseases in crops such as Tomato, Potato, Wheat, Paddy, Cotton, Corn, and Apple.
            </p>
            <p className="text-xs sm:text-sm text-slate-600">
              The engine matches photographic features against agronomic symptom libraries and generates a ranked potential diagnosis accompanied by organic bio-remedies and chemical spray dosage ratios.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 2 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 text-xs font-black flex items-center justify-center shrink-0">2</span>
              <span>AI Predictions Are Probabilistic & Not Guaranteed</span>
            </h2>
            <p>
              While designed to assist in rapid field scouting, computer vision models have inherent limitations. An AI prediction may occasionally be incorrect or incomplete. Real-world diagnostic accuracy depends heavily on:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1 text-xs text-slate-600">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <strong className="text-slate-900 block font-bold">• Photographic Quality & Lighting:</strong>
                <span>Harsh camera flash, heavy shadows, blurriness, or low camera resolution can obscure subtle lesion halos.</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <strong className="text-slate-900 block font-bold">• Disease Stage:</strong>
                <span>Early pinhead spots can visually resemble mechanical leaf abrasion, hail injury, or initial fungal spots.</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <strong className="text-slate-900 block font-bold">• Multi-Pathogen Complex:</strong>
                <span>Leaves affected concurrently by bacterial spots, nutrient deficiencies (e.g. Magnesium/Iron chlorosis), and fungal blight may create overlapping visual symptoms.</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <strong className="text-slate-900 block font-bold">• Crop Variety Differences:</strong>
                <span>Hybrid varieties may manifest distinct morphological responses to the same pathogen.</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Section 3 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 text-xs font-black flex items-center justify-center shrink-0">3</span>
              <span>Responsible Use of Chemical & Treatment Recommendations</span>
            </h2>
            <p>
              When a diagnosis result suggests chemical fungicides, bactericides, or bio-pesticides (such as Chlorothalonil, Metalaxyl, Azoxystrobin, or Trichoderma viride):
            </p>
            <ul className="space-y-2 text-xs sm:text-sm list-disc pl-5 text-slate-600">
              <li><strong>Verify Manufacturer Packaging:</strong> Always read the container label on the physical bottle or pouch for the exact statutory dosage, safety warnings, and compatibility guidelines.</li>
              <li><strong>Pre-Harvest Interval (PHI):</strong> Strictly observe the recommended waiting period between spray application and harvest to prevent harmful chemical residues.</li>
              <li><strong>Protective Gear:</strong> Always wear face masks, rubber gloves, and protective clothing during pesticide preparation and foliar spraying.</li>
              <li><strong>No Yield Guarantee:</strong> The platform does not guarantee complete crop recovery, disease eradication, or specific harvest yields.</li>
            </ul>
          </section>

          <hr className="border-slate-100" />

          {/* Section 4 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 text-xs font-black flex items-center justify-center shrink-0">4</span>
              <span>Transparency on Accuracy Metrics</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              To maintain complete honesty with our farming community, we clearly distinguish between different performance indicators:
            </p>
            <div className="space-y-3 text-xs sm:text-sm text-slate-600">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <strong className="text-slate-900 block font-bold mb-1">Platform Benchmark Display (e.g. 90% AI Accuracy):</strong>
                <span>Reflects controlled validation dataset evaluations under standard test conditions. It serves as a developmental benchmark rather than a guarantee of real-world field precision across all weather and camera setups.</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <strong className="text-slate-900 block font-bold mb-1">Individual Scan Confidence (e.g. 97.4% Match):</strong>
                <span>Represents the mathematical similarity score calculated between the specific uploaded image and top disease profiles in the reference library. It does not certify absolute biological certainty.</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Section 5 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 text-xs font-black flex items-center justify-center shrink-0">5</span>
              <span>Handling of Uploaded Images</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Photographs submitted to the scanner are processed to compute visual disease vectors. We do not extract facial or biometric data from leaf images, and we do not sell uploaded agricultural media to third parties.
            </p>
          </section>

          <hr className="border-slate-100" />

          {/* Section 6 */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 font-display flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 text-xs font-black flex items-center justify-center shrink-0">6</span>
              <span>Human Oversight & Farmer Support</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Whenever you encounter ambiguous symptoms, rare crop disorders, or rapid pest outbreaks, we strongly encourage contacting official agricultural experts:
            </p>
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm space-y-2 text-emerald-950">
              <div className="flex items-center gap-2 font-bold text-emerald-900">
                <PhoneCall className="w-4 h-4 text-emerald-700" />
                <span>Kisan Call Centre Toll-Free Helpline: 1800-180-1551</span>
              </div>
              <p>
                Free agricultural advisory service provided by agricultural experts in 22 regional Indian languages from 6:00 AM to 10:00 PM all 7 days of the week.
              </p>
            </div>
          </section>

        </div>

      </div>
    </div>
  );
}
