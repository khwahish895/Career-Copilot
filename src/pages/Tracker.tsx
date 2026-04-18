import { useEffect, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger, 
  DialogDescription 
} from '../components/ui/dialog';
import { 
  Building2, 
  Briefcase, 
  Calendar, 
  Plus, 
  MoreVertical,
  CheckCircle2,
  Clock,
  Rocket,
  XCircle
} from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { JobApplication } from '../types';
import { format } from 'date-fns';

const STATUS_CONFIG = {
  Applied: { color: 'bg-slate-100 text-slate-600', icon: Clock },
  Interview: { color: 'bg-blue-100 text-blue-600', icon: Rocket },
  Offer: { color: 'bg-emerald-100 text-emerald-600', icon: CheckCircle2 },
  Rejected: { color: 'bg-red-100 text-red-600', icon: XCircle },
};

export default function Tracker() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form State
  const [newApp, setNewApp] = useState({
    company: '',
    role: '',
    notes: ''
  });

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'users', user.uid, 'applications'),
      orderBy('appliedDate', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const apps = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as JobApplication[];
      setApplications(apps);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAdd = async () => {
    if (!user || !newApp.company || !newApp.role) return;
    
    await addDoc(collection(db, 'users', user.uid, 'applications'), {
      ...newApp,
      status: 'Applied',
      appliedDate: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    setNewApp({ company: '', role: '', notes: '' });
    setIsAddOpen(false);
  };

  const updateStatus = async (appId: string, status: string) => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid, 'applications', appId);
    await updateDoc(ref, { status, updatedAt: new Date().toISOString() });
  };

  const deleteApp = async (appId: string) => {
    if (!user) return;
    if (confirm('Delete this application?')) {
      const ref = doc(db, 'users', user.uid, 'applications', appId);
      await deleteDoc(ref);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col gap-6 max-w-[1024px] mx-auto">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-[18px] font-bold text-slate-900">Application Pipeline</h1>
          <p className="text-[12px] text-slate-500 font-medium tracking-tight">Monitoring {applications.length} active opportunities</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="font-bold gap-2 bg-primary">
              <Plus size={16} />
              Add Application
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md rounded-xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">New Application</DialogTitle>
              <DialogDescription className="text-xs">Log a new job application to start tracking.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Company Name</label>
                <Input 
                  placeholder="e.g. Stripe, Linear" 
                  value={newApp.company}
                  onChange={e => setNewApp(prev => ({ ...prev, company: e.target.value }))}
                  className="h-10 text-sm font-medium"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Job Role</label>
                <Input 
                  placeholder="e.g. Senior Frontend Engineer" 
                  value={newApp.role}
                  onChange={e => setNewApp(prev => ({ ...prev, role: e.target.value }))}
                  className="h-10 text-sm font-medium"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Notes (Optional)</label>
                <Input 
                  placeholder="e.g. Portfolio review pending" 
                  value={newApp.notes}
                  onChange={e => setNewApp(prev => ({ ...prev, notes: e.target.value }))}
                  className="h-10 text-sm font-medium"
                />
              </div>
              <Button className="w-full h-10 font-bold text-sm mt-2" onClick={handleAdd}>Save Application</Button>
            </div>
          </DialogContent>
        </Dialog>
      </header>

      {loading ? (
        <div className="text-center py-20 text-[12px] text-slate-400 font-medium italic animate-pulse">Loading tracker data...</div>
      ) : applications.length === 0 ? (
        <Card className="border-dashed border-2 flex-1 flex flex-col items-center justify-center p-20 text-slate-400 bg-slate-50/50 rounded-xl shadow-none">
            <Briefcase className="h-10 w-10 mb-4 opacity-20" />
            <h3 className="text-[14px] font-bold text-slate-600">No applications yet</h3>
            <p className="text-[11px] font-medium">Add your first job to see it here.</p>
        </Card>
      ) : (
        <div className="flex-1 overflow-auto pr-2 -mr-2 space-y-3">
          {applications.map((app) => (
            <ApplicationRow 
              key={app.id} 
              app={app} 
              onStatusChange={updateStatus} 
              onDelete={deleteApp} 
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ApplicationRow({ app, onStatusChange, onDelete, ...props }: { app: JobApplication, onStatusChange: any, onDelete: any, [key: string]: any }) {
  const config = STATUS_CONFIG[app.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.Applied;
  const StatusIcon = config.icon;

  return (
    <Card className="hover:shadow-sm transition-all border-slate-100 group shadow-none rounded-xl overflow-hidden">
      <CardContent className="p-3 md:p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-slate-50 border flex items-center justify-center text-slate-400 shrink-0">
              <Building2 size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="text-[14px] font-bold text-slate-900 truncate leading-tight">{app.company}</h3>
              <p className="text-[11px] font-medium text-slate-500 truncate">{app.role}</p>
            </div>
          </div>

          <div className="flex items-center gap-8 shrink-0">
            <div className="hidden md:block w-24">
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tight ${config.color}`}>
                    <StatusIcon size={12} />
                    {app.status}
                </span>
            </div>

            <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-bold text-slate-500 w-28">
                <Calendar size={13} className="text-slate-300" />
                {format(new Date(app.appliedDate), 'MMM d, yyyy')}
            </div>

            <div className="flex items-center gap-2">
                <select 
                    className="bg-slate-50 border rounded p-1 text-[10px] font-bold focus:outline-none"
                    value={app.status}
                    onChange={(e) => onStatusChange(app.id, e.target.value)}
                >
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Offer">Offer</option>
                    <option value="Rejected">Rejected</option>
                </select>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-300 hover:text-red-500" onClick={() => onDelete(app.id)}>
                    <MoreVertical size={14} />
                </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
