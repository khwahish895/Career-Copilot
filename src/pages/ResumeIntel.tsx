import { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { useDropzone } from 'react-dropzone';
import { Upload, CheckCircle, AlertCircle, Loader2, Brain } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { ai, MODELS } from '../lib/gemini';
import { Type } from '@google/genai';
import * as pdfjs from 'pdfjs-dist';

// Configure pdfjs worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export default function ResumeIntel() {
  const { user, profile } = useAuth();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const extractTextFromPdf = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map((item: any) => item.str);
        text += strings.join(' ') + '\n';
    }
    return text;
  };

  const analyzeResume = async (text: string, fileName: string) => {
    setAnalyzing(true);
    setError(null);
    try {
      const prompt = `
        Analyze this resume for a candidate targeting the role of "${profile?.targetRole || 'Professional'}".
        Resume Text: ${text}
        
        Provide:
        1. A score from 0-100 based on role relevance and impact.
        2. Extracted skills.
        3. Key strengths.
        4. Clear weaknesses.
        5. Specific suggestions for improvement.
      `;

      const response = await ai.models.generateContent({
        model: MODELS.flash,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["score", "skills", "strengths", "weaknesses", "suggestions"]
          }
        }
      });

      const analysis = JSON.parse(response.text || '{}');
      
      const resumeRef = collection(db, 'users', user!.uid, 'resumes');
      await addDoc(resumeRef, {
        userId: user!.uid,
        fileName,
        rawText: text,
        analysis,
        createdAt: new Date().toISOString()
      });

      setResult(analysis);
    } catch (err: any) {
      console.error(err);
      setError("Failed to analyze resume. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      let text = '';
      if (file.type === 'application/pdf') {
        text = await extractTextFromPdf(file);
      } else {
        text = await file.text();
      }
      await analyzeResume(text, file.name);
    } catch (err) {
      setError("Error reading file. Make sure it's a valid PDF or text file.");
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt']
    },
    multiple: false
  } as any);

  return (
    <div className="p-6 max-w-[1024px] mx-auto space-y-6">
      <header>
        <h1 className="text-[18px] font-bold text-slate-900 leading-tight">Resume Intelligence</h1>
        <p className="text-[12px] text-slate-500 font-medium tracking-tight mt-1">AI-powered audit for <span className="text-primary font-bold">{profile?.targetRole}</span></p>
      </header>

      {!result && !analyzing && (
        <Card className="border-dashed border-2 bg-[#F8FAFC] hover:bg-slate-50 transition-colors cursor-pointer rounded-xl shadow-none">
          <CardContent className="p-16 text-center" {...getRootProps()}>
            <input {...getInputProps()} />
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mx-auto mb-4">
              <Upload size={24} />
            </div>
            <h3 className="text-[16px] font-bold text-slate-900 mb-2">
              {isDragActive ? "Drop to Scan" : "Drag & drop resume"}
            </h3>
            <p className="text-[12px] text-slate-400 font-medium tracking-tight">PDF or Text files supported</p>
          </CardContent>
        </Card>
      )}

      {analyzing && (
        <Card className="rounded-xl shadow-none border">
          <CardContent className="p-16 text-center space-y-4">
            <Loader2 className="mx-auto h-10 w-10 text-primary animate-spin" />
            <div className="space-y-1">
                <h3 className="text-[16px] font-bold text-slate-900">Scanning Profile...</h3>
                <p className="text-[12px] text-slate-500 font-medium tracking-tight">Extracting intent and scoring impact.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg flex items-center gap-3 border border-red-100 text-[12px] font-bold">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {result && (
        <div className="grid gap-6">
          <Card className="rounded-xl shadow-none border overflow-hidden">
            <div className="bg-[#1E293B] p-6 text-white flex items-center justify-between">
                <div>
                    <div className="text-[11px] uppercase font-bold text-white/50 tracking-wider mb-1">Resume Strength</div>
                    <div className="text-[48px] font-black leading-none">{result.score}<span className="text-[16px] opacity-30">/100</span></div>
                </div>
                <div className="text-right">
                    <p className="text-[12px] font-medium text-white/70 max-w-[200px]">
                        Critical match for <span className="text-primary-foreground font-bold">{profile?.targetRole}</span> requirements.
                    </p>
                </div>
            </div>
            <CardContent className="p-6 grid md:grid-cols-2 gap-8 border-t">
              <section className="space-y-3">
                <h3 className="text-[11px] uppercase font-bold text-emerald-600 tracking-wider mb-2 flex items-center gap-2">
                  <CheckCircle size={14} />
                  Top Strengths
                </h3>
                <ul className="space-y-2">
                  {result.strengths.map((s: string, i: number) => (
                    <li key={i} className="text-[12px] font-medium text-slate-700 flex gap-2">
                      <span className="text-slate-300 font-bold">/</span> {s}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3">
                <h3 className="text-[11px] uppercase font-bold text-amber-600 tracking-wider mb-2 flex items-center gap-2">
                  <AlertCircle size={14} />
                  Improvement Areas
                </h3>
                <ul className="space-y-2">
                  {result.weaknesses.map((w: string, i: number) => (
                    <li key={i} className="text-[12px] font-medium text-slate-700 flex gap-2">
                      <span className="text-slate-300 font-bold">/</span> {w}
                    </li>
                  ))}
                </ul>
              </section>
            </CardContent>
          </Card>

          <Card className="rounded-xl shadow-none border">
            <div className="p-4 border-b">
                <div className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">Tactical Recommendations</div>
            </div>
            <CardContent className="p-4 space-y-2">
                {result.suggestions.map((s: string, i: number) => (
                    <div key={i} className="p-3 rounded-lg bg-[#F8FAFC] border flex gap-3 items-start">
                        <div className="w-5 h-5 rounded-md bg-white border flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">{i+1}</div>
                        <span className="text-[12px] font-medium text-slate-700 leading-normal">{s}</span>
                    </div>
                ))}
            </CardContent>
          </Card>

          <Button onClick={() => setResult(null)} variant="outline" size="sm" className="font-bold text-slate-500 border-dashed">Upload New Version</Button>
        </div>
      )}
    </div>
  );
}
