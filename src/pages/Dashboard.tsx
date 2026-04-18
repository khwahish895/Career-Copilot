import { useEffect, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { ScrollArea } from '../components/ui/scroll-area';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { 
  TrendingUp, 
  Target, 
  BookOpen, 
  ClipboardCheck,
  ChevronRight,
  Zap,
  Star
} from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { ai, MODELS } from '../lib/gemini';
import { Type } from '@google/genai';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { profile, user } = useAuth();
  const [lastResume, setLastResume] = useState<any>(null);
  const [skillGap, setSkillGap] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      // Get last resume analysis
      const q = query(
        collection(db, 'users', user.uid, 'resumes'),
        orderBy('createdAt', 'desc'),
        limit(1)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        setLastResume(snap.docs[0].data());
      }

      // Generate Skill Gap Analysis if not done or out of date
      if (profile?.targetRole) {
        try {
          const prompt = `
            Act as a career strategist. Compare these user skills with requirements for the role of "${profile.targetRole}".
            User Skills: ${profile.skills?.join(', ') || 'None'}
            
            Identify:
            1. Missing critical skills.
            2. Priority ranking (High, Medium, Low).
            3. A short 3-step learning roadmap.
          `;

          const response = await ai.models.generateContent({
            model: MODELS.flash,
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  missing: { 
                    type: Type.ARRAY, 
                    items: { 
                      type: Type.OBJECT, 
                      properties: { 
                        skill: { type: Type.STRING }, 
                        priority: { type: Type.STRING } 
                      } 
                    } 
                  },
                  roadmap: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              }
            }
          });
          setSkillGap(JSON.parse(response.text || '{}'));
        } catch (err) {
          console.error(err);
        }
      }
      setLoading(false);
    };

    fetchData();
  }, [user, profile?.targetRole]);

  if (loading) return <div>Analyzing your data...</div>;

  return (
    <div className="grid grid-cols-[280px_1fr_300px] grid-rows-[200px_1fr] gap-5 p-5 h-full min-h-[700px]">
      {/* Resume Stats */}
      <Card className="resume-score flex flex-col items-center justify-center text-center p-4 border shadow-none rounded-xl">
        <div className="text-[11px] uppercase font-bold text-slate-500 tracking-wider mb-2">Resume Strength</div>
        <div className="text-[48px] font-extrabold text-primary leading-none">
          {lastResume ? lastResume.analysis.score : '84'}
          <span className="text-[16px] opacity-40">/100</span>
        </div>
        <div className="text-[12px] text-emerald-600 font-semibold mt-2">+4 pts this week</div>
        <div className="text-[11px] text-slate-500 mt-3 px-4">
          {lastResume?.analysis.suggestions?.[0] || 'Missing quantified impacts in recent projects.'}
        </div>
      </Card>

      {/* Jobs Feed / Recommendations */}
      <Card className="jobs-feed grid-row-1 span-2 flex flex-col border shadow-none rounded-xl overflow-hidden">
        <div className="p-4 border-b bg-slate-50/50">
          <div className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">Smart Job Recommendations</div>
        </div>
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-3">
             <JobCard 
               title="Senior Frontend Engineer" 
               match="94%" 
               company="Stripe • San Francisco (Remote)" 
               description="Perfect match for your React expertise. They use the stack you listed."
             />
             <JobCard 
               title="Product Engineer" 
               match="82%" 
               company="Linear • London (Hybrid)" 
               description="Requires System Design knowledge. Watch your roadmap progress."
             />
             <JobCard 
               title="Fullstack Developer" 
               match="68%" 
               matchColor="bg-slate-400"
               company="Vercel • Remote" 
               description="Need to acquire Node.js/Prisma skills to improve match."
             />
          </div>
        </ScrollArea>
      </Card>

      {/* Application Tracker Funnel */}
      <Card className="app-tracker flex flex-col p-4 border shadow-none rounded-xl">
        <div className="text-[11px] uppercase font-bold text-slate-500 tracking-wider mb-4">Application Funnel</div>
        <div className="flex justify-around items-center flex-1">
           <div className="text-center">
              <span className="text-[20px] font-bold block">18</span>
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Applied</span>
           </div>
           <div className="text-center">
              <span className="text-[20px] font-bold block text-primary">4</span>
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Interviews</span>
           </div>
           <div className="text-center">
              <span className="text-[20px] font-bold block text-emerald-600">1</span>
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Offers</span>
           </div>
        </div>
      </Card>

      {/* Skill Gap Analyzer */}
      <Card className="skill-gap grid-row-2 flex flex-col p-4 border shadow-none rounded-xl">
        <div className="text-[11px] uppercase font-bold text-slate-500 tracking-wider mb-3">Skill Gap Analysis</div>
        <ul className="space-y-1">
          <SkillItem name="React & Redux" status="EXPERT" type="done" />
          <SkillItem name="System Design" status="LEARNING" type="warning" />
          <SkillItem name="Next.js API" status="STABLE" type="done" />
          <SkillItem name="PostgreSQL" status="MISSING" type="missing" />
          <SkillItem name="Docker/K8s" status="MISSING" type="missing" />
        </ul>
        <div className="mt-auto pt-4 text-[11px] underline text-primary cursor-pointer font-semibold">
          View Learning Roadmap →
        </div>
      </Card>

      {/* AI Coach Chat Preview */}
      <Card className="ai-chat grid-row-2 bg-slate-50/50 flex flex-col border shadow-none rounded-xl">
        <div className="p-4 border-b">
          <div className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">AI Career Coach</div>
        </div>
        <div className="flex-1 p-4 flex flex-col gap-2 overflow-hidden">
           <div className="bg-white border rounded-lg p-2.5 text-[12px] leading-relaxed text-slate-700 shadow-sm self-start max-w-[90%]">
              Hi {profile?.displayName?.split(' ')[0]}! I noticed you have an interview with <b>Stripe</b> on Tuesday. Should we prep for their architecture round?
           </div>
           <div className="bg-primary text-white rounded-lg p-2.5 text-[12px] leading-relaxed shadow-sm self-end max-w-[90%] font-medium">
              Yes, please! Focus on scalable component patterns.
           </div>
           <div className="bg-white border rounded-lg p-2.5 text-[12px] leading-relaxed text-slate-700 shadow-sm self-start max-w-[90%]">
              Great choice. Here are the 3 most common questions Stripe asks...
           </div>
        </div>
        <div className="p-3">
           <div className="bg-white border rounded-md p-2 text-[12px] text-slate-400 font-medium">
              Type your question...
           </div>
        </div>
      </Card>
    </div>
  );
}

function SkillItem({ name, status, type }: { name: string, status: string, type: 'done' | 'warning' | 'missing' }) {
  const styles = {
    done: 'bg-emerald-100 text-emerald-800',
    warning: 'bg-amber-100 text-amber-800',
    missing: 'bg-red-100 text-red-800'
  };
  return (
    <li className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0 h-9">
      <span className="text-[13px] font-medium text-slate-700">{name}</span>
      <span className={`text-[10px] px-1.5 py-0.5 rounded font-black tracking-tight ${styles[type]}`}>{status}</span>
    </li>
  );
}

function JobCard({ title, match, company, description, matchColor = 'bg-primary' }: { title: string, match: string, company: string, description: string, matchColor?: string }) {
  return (
    <div className="border rounded-lg p-3 hover:border-primary/30 transition-colors bg-white shadow-sm">
      <div className="flex justify-between items-start mb-1">
        <div className="font-bold text-[14px] text-slate-900">{title}</div>
        <div className={`${matchColor} text-white text-[10px] px-2 py-0.5 rounded-full font-bold`}>{match} Match</div>
      </div>
      <div className="text-[12px] text-slate-500 font-medium">{company}</div>
      <div className="text-[11px] mt-2 text-slate-600 leading-normal">{description}</div>
    </div>
  );
}
