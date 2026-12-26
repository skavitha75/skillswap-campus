import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Building,
  GraduationCap,
  MapPin,
  Clock,
  Github,
  Linkedin,
  Globe,
  Star,
  CheckCircle2,
  Edit2,
  Save,
  Plus,
  X,
  Sliders,
  Camera,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import avatarAlex from '../../assets/images/avatar_alex_student_1798007942150.jpg';
import avatarMaya from '../../assets/images/avatar_maya_student_1798007942282.jpg';
import avatarMarcus from '../../assets/images/avatar_marcus_student_1798007942170.jpg';
import avatarElena from '../../assets/images/avatar_elena_student_1798007940316.jpg';
import avatarDevin from '../../assets/images/avatar_devin_student_1798007941657.jpg';

const PRESET_AVATARS = [
  { id: 'alex', label: 'Alex', src: avatarAlex },
  { id: 'maya', label: 'Maya', src: avatarMaya },
  { id: 'marcus', label: 'Marcus', src: avatarMarcus },
  { id: 'elena', label: 'Elena', src: avatarElena },
  { id: 'devin', label: 'Devin', src: avatarDevin },
];

async function imageSrcToAvatarDataUrl(src: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not process image'));
        return;
      }
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => reject(new Error('Could not load selected image'));
    img.src = src;
  });
}

export const ProfilePage: React.FC = () => {
  const { currentUser, updateProfile, reviews } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(false);
  const [newInterest, setNewInterest] = useState('');

  // Avatar / Photo picker state
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>(currentUser.avatar);
  const [avatarUrlInput, setAvatarUrlInput] = useState('');
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [processingAvatar, setProcessingAvatar] = useState(false);
  const avatarFileRef = useRef<HTMLInputElement>(null);

  const openAvatarModal = () => {
    setAvatarPreview(currentUser.avatar);
    setAvatarUrlInput('');
    setAvatarError(null);
    setIsAvatarModalOpen(true);
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError(null);
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select a valid PNG, JPG, WEBP, or GIF image.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setAvatarError('Image is too large. Please pick an image under 8 MB.');
      return;
    }
    setProcessingAvatar(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const dataUrl = await imageSrcToAvatarDataUrl(String(reader.result));
          setAvatarPreview(dataUrl);
        } catch {
          setAvatarError('Could not process the selected photo.');
        } finally {
          setProcessingAvatar(false);
        }
      };
      reader.onerror = () => {
        setAvatarError('Could not read the selected photo.');
        setProcessingAvatar(false);
      };
      reader.readAsDataURL(file);
    } catch {
      setAvatarError('Could not process the selected photo.');
      setProcessingAvatar(false);
    }
  };

  const handleSelectPresetAvatar = async (src: string) => {
    setAvatarError(null);
    setProcessingAvatar(true);
    try {
      const dataUrl = await imageSrcToAvatarDataUrl(src);
      setAvatarPreview(dataUrl);
    } catch {
      setAvatarPreview(src);
    } finally {
      setProcessingAvatar(false);
    }
  };

  const handleApplyAvatarUrl = () => {
    const trimmed = avatarUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      setAvatarError('Image URL must start with http:// or https://');
      return;
    }
    setAvatarError(null);
    setAvatarPreview(trimmed);
  };

  const handleSaveAvatar = () => {
    if (!avatarPreview) return;
    updateProfile({ avatar: avatarPreview });
    setIsAvatarModalOpen(false);
    setSaveFeedback(true);
    setTimeout(() => setSaveFeedback(false), 2500);
  };

  const [formData, setFormData] = useState({
    name: currentUser.name,
    email: currentUser.email,
    department: currentUser.department,
    academicYear: currentUser.academicYear,
    gpa: currentUser.gpa || '3.85',
    bio: currentUser.bio,
    location: currentUser.location,
    availability: currentUser.availability,
    githubUrl: currentUser.githubUrl || '',
    linkedinUrl: currentUser.linkedinUrl || '',
    portfolioUrl: currentUser.portfolioUrl || '',
    interests: [...currentUser.interests],
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData);
    setIsEditing(false);
    setSaveFeedback(true);
    setTimeout(() => setSaveFeedback(false), 2500);
  };

  const handleAddInterest = () => {
    if (newInterest.trim() && !formData.interests.includes(newInterest.trim())) {
      setFormData(prev => ({
        ...prev,
        interests: [...prev.interests, newInterest.trim()]
      }));
      setNewInterest('');
    }
  };

  const handleRemoveInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  const myReviews = reviews.filter(r => r.revieweeId === currentUser.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Profile"
        description="Showcase your academic background, verified project experience, and technical focus to campus teammates."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'My Profile' }
        ]}
        action={
          isEditing ? (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFormData({
                    name: currentUser.name,
                    email: currentUser.email,
                    department: currentUser.department,
                    academicYear: currentUser.academicYear,
                    gpa: currentUser.gpa || '3.85',
                    bio: currentUser.bio,
                    location: currentUser.location,
                    availability: currentUser.availability,
                    githubUrl: currentUser.githubUrl || '',
                    linkedinUrl: currentUser.linkedinUrl || '',
                    portfolioUrl: currentUser.portfolioUrl || '',
                    interests: [...currentUser.interests],
                  });
                  setIsEditing(false);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={<Save className="w-4 h-4" />}
                onClick={handleSave}
              >
                Save Changes
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              icon={<Edit2 className="w-4 h-4" />}
              onClick={() => setIsEditing(true)}
            >
              Edit Profile
            </Button>
          )
        }
      />

      {saveFeedback && (
        <div className="p-3 bg-emerald-500/[0.12] border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Profile changes saved and synced across all project rosters!</span>
        </div>
      )}

      {/* Main Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Avatar & Academic Identity */}
        <div className="space-y-6">
          <div className="glass-surface rounded-2xl p-6 text-center">
            <div className="relative w-24 h-24 mx-auto mb-3 group">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-24 h-24 rounded-full object-cover border-2 border-violet-400/35 shadow-[0_0_24px_-6px_rgba(139,92,246,0.65)]"
              />
              <button
                type="button"
                onClick={openAvatarModal}
                aria-label="Change profile photo or avatar"
                title="Change photo or avatar"
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-sky-500 border-2 border-[#0d0822] flex items-center justify-center text-white shadow-lg hover:scale-105 transition-transform cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={openAvatarModal}
              className="text-2xs font-semibold text-sky-300 hover:text-sky-200 transition-colors mb-2 cursor-pointer"
            >
              Change Photo / Avatar
            </button>
            <h2 className="text-base font-bold text-white">{currentUser.name}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{currentUser.department}</p>

            <div className="flex items-center justify-center gap-1.5 mt-2">
              <Badge variant="indigo">{currentUser.academicYear}</Badge>
              <Badge variant="emerald">GPA {currentUser.gpa}</Badge>
            </div>

            <div className="mt-4 pt-4 border-t border-white/[0.08] text-left space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{currentUser.email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{currentUser.location}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{currentUser.availability}</span>
              </div>
            </div>

            {/* Social links */}
            <div className="mt-4 pt-4 border-t border-white/[0.08] flex items-center justify-center gap-3">
              {currentUser.githubUrl && (
                <a
                  href={currentUser.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 text-slate-400 hover:text-white hover:bg-white/[0.03] rounded-lg transition-colors"
                  aria-label="GitHub Profile"
                >
                  <Github className="w-4 h-4" />
                </a>
              )}
              {currentUser.linkedinUrl && (
                <a
                  href={currentUser.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 text-slate-400 hover:text-violet-300 hover:bg-white/[0.03] rounded-lg transition-colors"
                  aria-label="LinkedIn Profile"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
              {currentUser.portfolioUrl && (
                <a
                  href={currentUser.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 text-slate-400 hover:text-white hover:bg-white/[0.03] rounded-lg transition-colors"
                  aria-label="Portfolio Website"
                >
                  <Globe className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Peer Reputation Card */}
          <div className="glass-surface rounded-2xl p-5 ">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Peer Endorsements
            </h3>
            <div className="flex items-center gap-3">
              <div className="text-3xl font-bold font-mono text-white">{currentUser.rating}</div>
              <div>
                <div className="flex items-center gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-2xs text-slate-400 mt-1">
                  Based on {currentUser.reviewsCount} peer reviews across 5 campus projects
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Bio, Fields, Skills & Interests */}
        <div className="lg:col-span-2 space-y-6">
          {/* Bio & Academic Details Form */}
          <div className="glass-surface rounded-2xl p-6 ">
            <h3 className="text-sm font-bold text-white mb-4 pb-2 border-b border-white/[0.08]">
              Academic Background & Project Objectives
            </h3>

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Campus Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Academic Year
                    </label>
                    <select
                      value={formData.academicYear}
                      onChange={(e) => setFormData({ ...formData, academicYear: e.target.value as any })}
                      className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] focus:outline-none focus:border-violet-400"
                    >
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year / Senior">4th Year / Senior</option>
                      <option value="Postgraduate">Postgraduate</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Availability Status
                    </label>
                    <select
                      value={formData.availability}
                      onChange={(e) => setFormData({ ...formData, availability: e.target.value as any })}
                      className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] focus:outline-none focus:border-violet-400"
                    >
                      <option value="Available (15+ hrs/wk)">Available (15+ hrs/wk)</option>
                      <option value="Part-time (5-10 hrs/wk)">Part-time (5-10 hrs/wk)</option>
                      <option value="Busy with exams">Busy with exams</option>
                      <option value="Looking for Capstone">Looking for Capstone</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Bio & Collaboration Statement
                  </label>
                  <textarea
                    rows={4}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Campus Lab / Study Location
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Cumulative GPA
                    </label>
                    <input
                      type="text"
                      value={formData.gpa}
                      onChange={(e) => setFormData({ ...formData, gpa: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">GitHub URL</label>
                    <input
                      type="text"
                      value={formData.githubUrl}
                      onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">LinkedIn URL</label>
                    <input
                      type="text"
                      value={formData.linkedinUrl}
                      onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">Portfolio URL</label>
                    <input
                      type="text"
                      value={formData.portfolioUrl}
                      onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                    />
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {currentUser.bio}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-white/[0.08]">
                  <div className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.08]">
                    <span className="text-2xs text-slate-400 uppercase font-semibold">Department</span>
                    <p className="text-xs font-bold text-slate-100 mt-0.5 truncate">{currentUser.department}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.08]">
                    <span className="text-2xs text-slate-400 uppercase font-semibold">Class Year</span>
                    <p className="text-xs font-bold text-slate-100 mt-0.5">{currentUser.academicYear}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.08]">
                    <span className="text-2xs text-slate-400 uppercase font-semibold">Availability</span>
                    <p className="text-xs font-bold text-violet-300 mt-0.5 truncate">{currentUser.availability}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.08]">
                    <span className="text-2xs text-slate-400 uppercase font-semibold">Completed Projects</span>
                    <p className="text-xs font-bold font-mono text-slate-100 mt-0.5">{currentUser.completedProjectsCount}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Skills Preview & Matrix Link */}
          <div className="glass-surface rounded-2xl p-6 ">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/[0.08]">
              <div>
                <h3 className="text-sm font-bold text-white">Technical Skills</h3>
                <p className="text-2xs text-slate-400">Skills visible to project leads and algorithm matching</p>
              </div>
              <Link to="/skills">
                <Button size="sm" variant="outline" icon={<Sliders className="w-3.5 h-3.5" />}>
                  Manage All Skills
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {currentUser.skills.map((skill) => (
                <div
                  key={skill.id}
                  className="p-3 rounded-lg border border-white/[0.10] bg-white/[0.03] flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-100">{skill.name}</p>
                    <span className="text-2xs text-slate-400 font-medium">{skill.category}</span>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={
                        skill.level === 'Expert'
                          ? 'emerald'
                          : skill.level === 'Advanced'
                          ? 'indigo'
                          : 'slate'
                      }
                      size="sm"
                    >
                      {skill.level}
                    </Badge>
                    <p className="text-2xs font-mono text-slate-400 mt-0.5">
                      {skill.endorsements} endors.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interests & Research Domains */}
          <div className="glass-surface rounded-2xl p-6 ">
            <h3 className="text-sm font-bold text-white mb-2">Interests & Research Topics</h3>
            <p className="text-2xs text-slate-400 mb-4">Used by the Smart Match system to suggest relevant capstone topics</p>

            <div className="flex flex-wrap gap-2 mb-4">
              {formData.interests.map((interest) => (
                <span
                  key={interest}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-violet-500/[0.10] text-violet-300 text-xs font-medium border border-violet-400/20"
                >
                  <span>{interest}</span>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => handleRemoveInterest(interest)}
                      className="text-indigo-400 hover:text-violet-300"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>

            {isEditing && (
              <div className="flex items-center gap-2 max-w-sm">
                <input
                  type="text"
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  placeholder="e.g. Distributed Consensus"
                  className="flex-1 px-3 py-1.5 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleAddInterest}
                  icon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Photo & Avatar Picker Modal */}
      {isAvatarModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsAvatarModalOpen(false)}
          title="Update Profile Photo or Avatar"
          description="Upload a photo from your device, pick a campus avatar, or paste an image URL."
        >
          <div className="space-y-5">
            {avatarError && (
              <div className="p-3 bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{avatarError}</span>
              </div>
            )}

            {/* Live Preview */}
            <div className="flex flex-col items-center gap-2">
              <img
                src={avatarPreview}
                alt="Preview"
                className="w-24 h-24 rounded-full object-cover border-2 border-violet-400/45 shadow-[0_0_24px_-6px_rgba(139,92,246,0.7)]"
              />
              <span className="text-2xs text-slate-400">
                {processingAvatar ? 'Optimizing image...' : 'Live preview'}
              </span>
            </div>

            {/* Option 1: Upload Photo */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-200">
                Upload Photo
              </label>
              <input
                ref={avatarFileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleAvatarFileChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                icon={<Upload className="w-3.5 h-3.5" />}
                onClick={() => avatarFileRef.current?.click()}
              >
                Choose Photo from Device
              </Button>
            </div>

            {/* Option 2: Choose Preset Avatar */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-200">
                Or Pick a Student Avatar
              </label>
              <div className="grid grid-cols-5 gap-2.5">
                {PRESET_AVATARS.map((item) => {
                  const isSelected = avatarPreview === item.src;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectPresetAvatar(item.src)}
                      className={`group flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-violet-400 bg-violet-500/20'
                          : 'border-white/10 bg-white/[0.03] hover:border-violet-400/50 hover:bg-white/[0.07]'
                      }`}
                    >
                      <img
                        src={item.src}
                        alt={item.label}
                        className="w-11 h-11 rounded-full object-cover ring-1 ring-white/20"
                      />
                      <span className="text-2xs text-slate-300 group-hover:text-white">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Option 3: Paste Image URL */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-200">
                Or Paste Image URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={avatarUrlInput}
                  onChange={(e) => setAvatarUrlInput(e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="flex-1 px-3 py-2 text-xs glass-input rounded-lg"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleApplyAvatarUrl}
                >
                  Preview
                </Button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-white/[0.08]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsAvatarModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={processingAvatar}
                onClick={handleSaveAvatar}
                icon={<Save className="w-3.5 h-3.5" />}
              >
                Save Photo
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
