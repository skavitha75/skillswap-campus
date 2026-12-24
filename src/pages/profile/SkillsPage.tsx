import React, { useState } from 'react';
import {
  Sliders,
  Plus,
  Trash2,
  CheckCircle2,
  Search,
  Award,
  Layers,
  Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { ALL_SKILLS_CATALOG } from '../../data/mockData';
import { SkillLevel, UserSkill } from '../../types';

export const SkillsPage: React.FC = () => {
  const { currentUser, addSkill, removeSkill, updateSkillLevel } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchCatalog, setSearchCatalog] = useState('');
  const [customSkillName, setCustomSkillName] = useState('');
  const [customCategory, setCustomCategory] = useState<UserSkill['category']>('Frontend');
  const [customLevel, setCustomLevel] = useState<SkillLevel>('Intermediate');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const categories = ['All', 'Frontend', 'Backend', 'AI / ML', 'Mobile', 'Design', 'DevOps', 'Cybersecurity'];

  const filteredUserSkills = currentUser.skills.filter(s => {
    if (selectedCategory !== 'All' && s.category !== selectedCategory) return false;
    return true;
  });

  const availableCatalog = ALL_SKILLS_CATALOG.filter(catItem => {
    const alreadyHas = currentUser.skills.some(s => s.name.toLowerCase() === catItem.name.toLowerCase());
    if (alreadyHas) return false;
    if (searchCatalog.trim() && !catItem.name.toLowerCase().includes(searchCatalog.toLowerCase())) return false;
    return true;
  });

  const handleAddCatalogSkill = (item: typeof ALL_SKILLS_CATALOG[0]) => {
    addSkill({
      name: item.name,
      category: item.category,
      level: 'Intermediate',
    });
    setActionNotice(`Added ${item.name} to your profile skills.`);
    setTimeout(() => setActionNotice(null), 2500);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSkillName.trim()) return;

    addSkill({
      name: customSkillName.trim(),
      category: customCategory,
      level: customLevel,
    });
    setCustomSkillName('');
    setActionNotice(`Added "${customSkillName.trim()}" to your profile.`);
    setTimeout(() => setActionNotice(null), 2500);
  };

  const handleRemove = (id: string, name: string) => {
    removeSkill(id);
    setActionNotice(`Removed ${name} from your profile.`);
    setTimeout(() => setActionNotice(null), 2500);
  };

  // Skill level counts
  const expertCount = currentUser.skills.filter(s => s.level === 'Expert').length;
  const advancedCount = currentUser.skills.filter(s => s.level === 'Advanced').length;
  const intermediateCount = currentUser.skills.filter(s => s.level === 'Intermediate').length;
  const beginnerCount = currentUser.skills.filter(s => s.level === 'Beginner').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skills Management & Proficiency Matrix"
        description="Curate your engineering and design proficiencies. Accurate skill levels improve match rates with capstone and hackathon teams."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Profile', href: '/profile' },
          { label: 'Skills' }
        ]}
      />

      {actionNotice && (
        <div className="p-3 bg-emerald-500/[0.12] border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Proficiency Distribution Strip */}
      <div className="glass-surface rounded-2xl p-5 ">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Proficiency Distribution Breakdown
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3 bg-emerald-500/[0.12] border border-emerald-100 rounded-lg">
            <span className="text-2xs font-semibold text-emerald-200 uppercase">Expert</span>
            <p className="text-2xl font-bold font-mono tabular-nums text-emerald-900 mt-1">{expertCount}</p>
            <span className="text-2xs text-emerald-300">Highest mastery</span>
          </div>

          <div className="p-3 bg-violet-500/[0.10] border border-violet-400/20 rounded-lg">
            <span className="text-2xs font-semibold text-violet-200 uppercase">Advanced</span>
            <p className="text-2xl font-bold font-mono tabular-nums text-violet-100 mt-1">{advancedCount}</p>
            <span className="text-2xs text-violet-300">Project-ready</span>
          </div>

          <div className="p-3 bg-white/[0.06] border border-white/[0.10] rounded-lg">
            <span className="text-2xs font-semibold text-slate-100 uppercase">Intermediate</span>
            <p className="text-2xl font-bold font-mono tabular-nums text-white mt-1">{intermediateCount}</p>
            <span className="text-2xs text-slate-300">Active coursework</span>
          </div>

          <div className="p-3 bg-amber-500/[0.12] border border-amber-100 rounded-lg">
            <span className="text-2xs font-semibold text-amber-200 uppercase">Beginner</span>
            <p className="text-2xl font-bold font-mono tabular-nums text-amber-900 mt-1">{beginnerCount}</p>
            <span className="text-2xs text-amber-300">Currently learning</span>
          </div>
        </div>
      </div>

      {/* Two Column Layout: User Skills vs Catalog / Add Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: My Active Skills Table/Cards */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-surface rounded-2xl p-5 ">
            {/* Category Filter Pills (Functional Buttons) */}
            <div className="flex items-center justify-between flex-wrap gap-3 mb-4 pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-1.5 flex-wrap">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white/[0.06] text-slate-300 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <span className="text-2xs text-slate-400 font-mono">
                Showing {filteredUserSkills.length} of {currentUser.skills.length} skills
              </span>
            </div>

            {/* Skills Table */}
            {filteredUserSkills.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400">
                No skills found in the "{selectedCategory}" category.
              </p>
            ) : (
              <div className="divide-y divide-white/[0.07]">
                {filteredUserSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-white">{skill.name}</h4>
                        <span className="text-2xs px-2 py-0.5 rounded bg-white/[0.06] text-slate-300 font-medium">
                          {skill.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-2xs text-slate-400 mt-1">
                        <span className="flex items-center gap-1">
                          <Award className="w-3 h-3 text-amber-500" />
                          <span className="font-mono font-medium">{skill.endorsements}</span> peer endorsements
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Level selector */}
                      <div className="flex items-center gap-1 bg-white/[0.06] p-0.5 rounded-lg">
                        {(['Beginner', 'Intermediate', 'Advanced', 'Expert'] as SkillLevel[]).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => updateSkillLevel(skill.id, lvl)}
                            className={`px-2 py-1 text-2xs font-semibold rounded-md transition-colors cursor-pointer ${
                              skill.level === lvl
                                ? lvl === 'Expert'
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : lvl === 'Advanced'
                                  ? 'bg-indigo-600 text-white shadow-xs'
                                  : 'bg-white/[0.04] text-white shadow-xs'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => handleRemove(skill.id, skill.name)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-500/[0.12] rounded-lg transition-colors cursor-pointer"
                        title="Remove skill"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Quick Add Catalog & Custom Skill */}
        <div className="space-y-6">
          {/* Custom Skill Input */}
          <div className="glass-surface rounded-2xl p-5 ">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Add Custom Skill
            </h3>
            <form onSubmit={handleAddCustom} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">Skill Name</label>
                <input
                  type="text"
                  value={customSkillName}
                  onChange={(e) => setCustomSkillName(e.target.value)}
                  placeholder="e.g. GraphQL, Solidity"
                  className="w-full px-3 py-1.5 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">Category</label>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as any)}
                  className="w-full px-3 py-1.5 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] focus:outline-none focus:border-violet-400"
                >
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="AI / ML">AI / ML</option>
                  <option value="Mobile">Mobile</option>
                  <option value="Design">Design</option>
                  <option value="DevOps">DevOps</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">Proficiency Level</label>
                <select
                  value={customLevel}
                  onChange={(e) => setCustomLevel(e.target.value as SkillLevel)}
                  className="w-full px-3 py-1.5 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] focus:outline-none focus:border-violet-400"
                >
                  <option value="Beginner">Beginner (1-6 months)</option>
                  <option value="Intermediate">Intermediate (6-18 months)</option>
                  <option value="Advanced">Advanced (1.5+ years)</option>
                  <option value="Expert">Expert (Extensive capstone / prod experience)</option>
                </select>
              </div>

              <Button type="submit" size="sm" className="w-full" icon={<Plus className="w-3.5 h-3.5" />}>
                Add to My Skills
              </Button>
            </form>
          </div>

          {/* Catalog Quick Pick */}
          <div className="glass-surface rounded-2xl p-5 ">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Popular Campus Catalog
            </h3>
            <p className="text-2xs text-slate-400 mb-3">Click to immediately add to your profile</p>

            <div className="relative mb-3">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchCatalog}
                onChange={(e) => setSearchCatalog(e.target.value)}
                placeholder="Filter catalog..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-white/[0.10] rounded-lg focus:outline-none focus:border-violet-400"
              />
            </div>

            <div className="max-h-60 overflow-y-auto space-y-1.5">
              {availableCatalog.slice(0, 8).map((catItem) => (
                <div
                  key={catItem.name}
                  onClick={() => handleAddCatalogSkill(catItem)}
                  className="flex items-center justify-between p-2 rounded-lg border border-white/[0.08] hover:border-violet-400/30 hover:bg-violet-500/[0.10] transition-colors cursor-pointer text-xs"
                >
                  <span className="font-medium text-slate-100">{catItem.name}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-2xs text-slate-400">{catItem.category}</span>
                    <Plus className="w-3.5 h-3.5 text-violet-300" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
