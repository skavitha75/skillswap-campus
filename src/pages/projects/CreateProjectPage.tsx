import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderPlus,
  Plus,
  Trash2,
  Calendar,
  Users,
  Code2,
  AlertCircle,
  CheckCircle2,
  ListChecks
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { ProjectCategory, SkillLevel } from '../../types';

export const CreateProjectPage: React.FC = () => {
  const { createProject } = useApp();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Web Development');
  const [maxTeamSize, setMaxTeamSize] = useState<number>(4);
  const [deadline, setDeadline] = useState('Dec 20, 2026');

  // Skill requirements
  const [skillInput, setSkillInput] = useState('');
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('Intermediate');
  const [requiredSkills, setRequiredSkills] = useState<{ name: string; level: SkillLevel }[]>([
    { name: 'React', level: 'Advanced' },
    { name: 'TypeScript', level: 'Intermediate' },
  ]);

  // Open roles
  const [roleInput, setRoleInput] = useState('');
  const [openRoles, setOpenRoles] = useState<string[]>([
    'Backend Engineer',
    'UI/UX Designer',
  ]);

  // Deliverables
  const [deliverableInput, setDeliverableInput] = useState('');
  const [deliverables, setDeliverables] = useState<string[]>([
    'Functional prototype tested with campus students',
    'Final technical report and system documentation',
  ]);

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddSkill = () => {
    if (skillInput.trim() && !requiredSkills.some(s => s.name.toLowerCase() === skillInput.trim().toLowerCase())) {
      setRequiredSkills([...requiredSkills, { name: skillInput.trim(), level: skillLevel }]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (name: string) => {
    setRequiredSkills(requiredSkills.filter(s => s.name !== name));
  };

  const handleAddRole = () => {
    if (roleInput.trim() && !openRoles.includes(roleInput.trim())) {
      setOpenRoles([...openRoles, roleInput.trim()]);
      setRoleInput('');
    }
  };

  const handleRemoveRole = (role: string) => {
    setOpenRoles(openRoles.filter(r => r !== role));
  };

  const handleAddDeliverable = () => {
    if (deliverableInput.trim()) {
      setDeliverables([...deliverables, deliverableInput.trim()]);
      setDeliverableInput('');
    }
  };

  const handleRemoveDeliverable = (idx: number) => {
    setDeliverables(deliverables.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !tagline.trim() || !description.trim()) {
      setError('Please provide project title, tagline, and comprehensive description.');
      return;
    }

    if (requiredSkills.length === 0) {
      setError('Please specify at least one required technical skill.');
      return;
    }

    setIsSubmitting(true);

    const newId = createProject({
      title: title.trim(),
      tagline: tagline.trim(),
      description: description.trim(),
      category,
      status: 'Recruiting',
      maxTeamSize,
      requiredSkills,
      openRoles,
      deadline,
      deliverables,
      milestones: [
        { id: `m-${Date.now()}-1`, title: 'Team alignment & requirement spec', dueDate: 'Nov 15, 2026', completed: false },
        { id: `m-${Date.now()}-2`, title: 'Core prototype development', dueDate: 'Dec 05, 2026', completed: false },
        { id: `m-${Date.now()}-3`, title: 'Final presentation & demo testing', dueDate: deadline, completed: false },
      ]
    });

    setTimeout(() => {
      navigate(`/projects/${newId}`);
    }, 400);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Publish New Campus Project"
        description="Launch an academic capstone, research study, or hackathon initiative to recruit skilled campus collaborators."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Projects', href: '/projects' },
          { label: 'New Project' }
        ]}
      />

      {error && (
        <div className="p-3 bg-rose-500/[0.12] border border-rose-400/30 text-rose-300 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="glass-surface rounded-2xl p-5  space-y-4">
          <h2 className="text-sm font-bold text-white border-b border-white/[0.08] pb-2">
            1. Project Overview & Scope
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Project Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. AgriSensor: Automated Campus Greenhouse Irrigation"
              className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Short Tagline (1 sentence summary) *
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. IoT moisture sensing nodes and real-time solar battery telemetry."
              className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Academic Domain / Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] focus:outline-none focus:border-violet-400"
              >
                <option value="Web Development">Web Development</option>
                <option value="Machine Learning">Machine Learning</option>
                <option value="Mobile App">Mobile App</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Blockchain">Blockchain</option>
                <option value="Data Analytics">Data Analytics</option>
                <option value="IoT & Hardware">IoT & Hardware</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Maximum Team Size
              </label>
              <input
                type="number"
                min={2}
                max={8}
                value={maxTeamSize}
                onChange={(e) => setMaxTeamSize(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Target Completion Deadline
              </label>
              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="e.g. Dec 15, 2026"
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Detailed Description & Methodology *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the real-world problem, proposed engineering architecture, and expected impact on campus or academic evaluation..."
              className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
              required
            />
          </div>
        </div>

        {/* Required Skills & Positions */}
        <div className="glass-surface rounded-2xl p-5  space-y-4">
          <h2 className="text-sm font-bold text-white border-b border-white/[0.08] pb-2">
            2. Teammate Skills & Open Roles
          </h2>

          {/* Skills Builder */}
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Required Technical Proficiencies *
            </label>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Skill name (e.g. PyTorch, Docker, Flutter)"
                className="flex-1 px-3 py-1.5 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
              />
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                className="px-3 py-1.5 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] focus:outline-none focus:border-violet-400"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddSkill}
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Skill
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {requiredSkills.map((sk) => (
                <span
                  key={sk.name}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.06] text-slate-200 text-xs border border-white/[0.10]"
                >
                  <span className="font-semibold text-white">{sk.name}</span>
                  <span className="text-2xs text-slate-400">({sk.level})</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(sk.name)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Open Roles */}
          <div className="pt-3 border-t border-white/[0.08]">
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Open Positions to Fill
            </label>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="text"
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value)}
                placeholder="Role title (e.g. Firmware Engineer, Lead Tester)"
                className="flex-1 px-3 py-1.5 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddRole}
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Role
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {openRoles.map((role) => (
                <span
                  key={role}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-violet-500/[0.10] text-violet-300 text-xs border border-violet-400/20"
                >
                  <span>{role}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRole(role)}
                    className="text-indigo-400 hover:text-violet-200"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Deliverables */}
        <div className="glass-surface rounded-2xl p-5  space-y-4">
          <h2 className="text-sm font-bold text-white border-b border-white/[0.08] pb-2">
            3. Target Capstone Deliverables
          </h2>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={deliverableInput}
              onChange={(e) => setDeliverableInput(e.target.value)}
              placeholder="e.g. Live sensor demonstration at Fall Capstone Expo"
              className="flex-1 px-3 py-1.5 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddDeliverable}
              icon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Deliverable
            </Button>
          </div>

          <div className="space-y-2">
            {deliverables.map((deliv, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.10] text-xs"
              >
                <div className="flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-100">{deliv}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveDeliverable(idx)}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/projects')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            icon={<FolderPlus className="w-4 h-4" />}
          >
            {isSubmitting ? 'Creating Project...' : 'Publish Project & Start Recruiting'}
          </Button>
        </div>
      </form>
    </div>
  );
};
