export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  targetRole?: string;
  skills?: string[];
  experience?: string;
  createdAt: string;
}

export interface ResumeAnalysis {
  id: string;
  userId: string;
  fileName: string;
  rawText: string;
  analysis: {
    score: number;
    skills: string[];
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
  };
  createdAt: string;
}

export interface JobApplication {
  id: string;
  userId: string;
  company: string;
  role: string;
  status: 'Applied' | 'Interview' | 'Offer' | 'Rejected';
  notes?: string;
  appliedDate: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  role: 'user' | 'model';
  content: string;
  createdAt: string;
}
