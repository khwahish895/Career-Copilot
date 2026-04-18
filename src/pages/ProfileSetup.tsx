import { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { X, Plus, Target, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ProfileSetup() {
  const { profile, updateProfile } = useAuth();
  const [targetRole, setTargetRole] = useState(profile?.targetRole || '');
  const [newSkill, setNewSkill] = useState('');
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const handleAddSkill = () => {
    if (newSkill && !skills.includes(newSkill)) {
      setSkills([...skills, newSkill]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({
        targetRole,
        skills,
      });
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-12 px-4">
      <Card className="rounded-xl shadow-none border">
        <CardHeader className="space-y-1">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-2">
            <Target size={20} />
          </div>
          <CardTitle className="text-[20px] font-black uppercase tracking-tight">Strategy Setup</CardTitle>
          <CardDescription className="text-[12px] font-medium text-slate-500">
            Define your career objectives to prime the AI strategist.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Target Role</label>
            <Input 
              placeholder="e.g. Senior Frontend Engineer" 
              value={targetRole} 
              onChange={(e) => setTargetRole(e.target.value)}
              className="h-11 font-medium text-[13px]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Professional Skills</label>
            <div className="flex gap-2">
              <Input 
                placeholder="Add a skill (e.g. React, Docker...)" 
                value={newSkill} 
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                className="h-11 font-medium text-[13px]"
              />
              <Button onClick={handleAddSkill} size="sm" variant="outline" className="h-11 w-11 shrink-0 p-0 border-slate-200">
                <Plus size={18} />
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-3">
              {skills.map(skill => (
                <div key={skill} className="bg-slate-50 border text-slate-600 px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 shadow-sm">
                  {skill}
                  <X 
                    size={12} 
                    className="cursor-pointer hover:text-red-500 transition-colors" 
                    onClick={() => handleRemoveSkill(skill)}
                  />
                </div>
              ))}
              {skills.length === 0 && (
                <span className="text-[11px] text-slate-400 italic">No skills added yet.</span>
              )}
            </div>
          </div>

          <Button 
            className="w-full h-11 text-[13px] font-bold uppercase tracking-wider" 
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Syncing...' : 'Review Strategy Dashboard'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
