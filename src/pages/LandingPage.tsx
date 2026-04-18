import { Button } from '../components/ui/button';
import { useAuth } from '../lib/AuthContext';
import { Target, Zap, TrendingUp, Search } from 'lucide-react';
import { motion } from 'motion/react';

export default function LandingPage() {
  const { signIn } = useAuth();

  return (
    <div className="min-h-screen bg-[#F1F5F9] selection:bg-primary/20 flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between p-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-primary rounded shadow-sm shadow-primary/20" />
          <span className="text-[20px] font-black uppercase tracking-tighter text-slate-900">COPILOT</span>
        </div>
        <Button onClick={signIn} size="sm" className="font-bold border bg-white text-slate-900 hover:bg-slate-50 shadow-sm">
          Sign In
        </Button>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center py-20 px-6 max-w-5xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white border shadow-sm text-[11px] font-black uppercase tracking-widest text-primary mb-8 animate-bounce">
            <Zap size={14} />
            <span>AI-Powered Career Strategist</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-8 leading-[1.1] text-slate-900">
            STRATEGY FIRST.<br />
            <span className="text-primary italic">EMPLOYMENT FOLLOWS.</span>
          </h1>
          <p className="text-[14px] md:text-[16px] text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            The platform that treats your job search as a data problem. Analyze resumes, bridge skill gaps, and execute with an AI coach by your side.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button onClick={signIn} size="xl" className="h-14 px-10 rounded-lg text-[14px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all">
              Initialize Copilot
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Features - High Density Grid */}
      <section className="bg-white border-y py-16">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8">
          <FeatureCard 
            icon={TrendingUp}
            title="Resume Intelligence"
            description="Score your impact against ATS logic. Identify missing quantified targets instantly."
          />
          <FeatureCard 
            icon={Search}
            title="Skill Gap Analysis"
            description="Automatic matching against market requirements for your target role stack."
          />
          <FeatureCard 
            icon={Target}
            title="Execution Pipeline"
            description="A high-density tracker for your applications, interviews, and offer letters."
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t font-mono text-[10px] text-slate-400 uppercase tracking-[0.2em] text-center bg-slate-50/50">
        Built with Google Vertex AI & Cloud Firestore • © 2026 COPILOT CORP
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="p-6 rounded-xl border bg-slate-50/30 hover:border-primary/30 transition-all group">
      <div className="w-10 h-10 rounded-lg bg-white border shadow-sm flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
        <Icon size={20} />
      </div>
      <h3 className="text-[14px] font-black uppercase tracking-tight mb-2 text-slate-900 leading-tight">{title}</h3>
      <p className="text-[12px] text-slate-500 font-medium leading-relaxed">{description}</p>
    </div>
  );
}
