import React, { useState } from 'react';
import {
  Star,
  Plus,
  CheckCircle2,
  Award,
  ThumbsUp,
  MessageSquareQuote,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';

export const ReviewsPage: React.FC = () => {
  const { reviews, students, projects, currentUser, addReview } = useApp();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const myProjects = projects.filter((p) =>
    p.members.some((m) => m.studentId === currentUser.id)
  );
  const selectableProjects = myProjects.length > 0 ? myProjects : projects;
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    selectableProjects[0]?.id || ''
  );
  const activeReviewProject =
    selectableProjects.find((p) => p.id === selectedProjectId) || selectableProjects[0];

  const eligibleReviewees = activeReviewProject
    ? activeReviewProject.members
        .filter((m) => m.studentId !== currentUser.id)
        .map((m) => ({
          id: m.studentId,
          name: m.name,
          department: m.department,
        }))
    : students
        .filter((s) => s.id !== currentUser.id)
        .map((s) => ({
          id: s.id,
          name: s.name,
          department: s.department,
        }));

  const [selectedRevieweeId, setSelectedRevieweeId] = useState(eligibleReviewees[0]?.id || '');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [strengthsInput, setStrengthsInput] = useState('Code quality, Clear communication');
  const [improvements, setImprovements] = useState('Continue documenting internal functions.');
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Compute average score across all reviews
  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNotice(null);
    if (!comment.trim()) return;
    if (!activeReviewProject) {
      setErrorNotice('Please select a project first.');
      return;
    }

    const reviewee =
      eligibleReviewees.find((s) => s.id === selectedRevieweeId) || eligibleReviewees[0];
    if (!reviewee) {
      setErrorNotice('No eligible teammates found on this project to review.');
      return;
    }

    addReview({
      projectId: activeReviewProject.id,
      projectTitle: activeReviewProject.title,
      revieweeId: reviewee.id,
      revieweeName: reviewee.name,
      rating,
      comment: comment.trim(),
      strengths: strengthsInput.split(',').map((s) => s.trim()).filter(Boolean),
      improvements: improvements.trim(),
    });

    setIsFormOpen(false);
    setComment('');
    setFeedbackNotice(`Peer review successfully submitted for ${reviewee.name}!`);
    setTimeout(() => setFeedbackNotice(null), 3000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Peer Reviews & Academic Endorsements"
        description="Verified student feedback evaluating collaboration reliability, code craftsmanship, and team contribution."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Workspace' },
          { label: 'Reviews' }
        ]}
        action={
          <Button
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setIsFormOpen(true)}
          >
            Submit Peer Review
          </Button>
        }
      />

      {feedbackNotice && (
        <div className="p-3 bg-emerald-500/[0.12] border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedbackNotice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="p-3 bg-rose-500/[0.12] border border-rose-400/30 text-rose-200 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* Aggregate Reputation Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 flex items-center gap-4">
          <div className="text-3xl font-bold font-mono text-white tabular-nums">
            {avgRating}
          </div>
          <div>
            <div className="flex items-center gap-1 text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-2xs text-slate-400 mt-1">Platform Average Rating</p>
          </div>
        </Card>

        <Card className="p-5">
          <span className="text-2xs font-semibold text-slate-400 uppercase">Total Evaluations</span>
          <p className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
            {reviews.length}
          </p>
          <span className="text-2xs text-emerald-600 font-medium">100% Verified Campus Peers</span>
        </Card>

        <Card className="p-5">
          <span className="text-2xs font-semibold text-slate-400 uppercase">Top Endorsed Attribute</span>
          <p className="text-sm font-bold text-violet-300 mt-1">
            Technical Leadership & Clean Code
          </p>
          <span className="text-2xs text-slate-400">Most frequent peer recommendation</span>
        </Card>
      </div>

      {/* Peer Review Cards */}
      <div className="space-y-4">
        {reviews.map((rev) => (
          <Card key={rev.id} className="p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <img
                  src={rev.reviewerAvatar}
                  alt={rev.reviewerName}
                  className="w-10 h-10 rounded-full object-cover border border-white/[0.10]"
                />
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    {rev.reviewerName}{' '}
                    <span className="font-normal text-slate-400">reviewed</span>{' '}
                    <span className="text-violet-300">{rev.revieweeName}</span>
                  </h4>
                  <p className="text-2xs text-slate-400 mt-0.5">
                    Project: {rev.projectTitle} · {rev.createdAt}
                  </p>
                </div>
              </div>

              {/* Rating stars */}
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < rev.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200'
                    }`}
                  />
                ))}
                <span className="font-mono text-xs font-bold text-slate-200 ml-1">
                  {rev.rating}.0
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic">
              "{rev.comment}"
            </p>

            {/* Strengths & Improvements */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-2xs">
              <div className="p-2.5 rounded-lg bg-emerald-500/[0.12] border border-emerald-100 text-emerald-900">
                <span className="font-bold uppercase tracking-wider text-emerald-300 block mb-1">
                  Demonstrated Strengths
                </span>
                <div className="flex flex-wrap gap-1">
                  {rev.strengths.map((str) => (
                    <span key={str} className="px-1.5 py-0.5 rounded bg-white/[0.04] text-emerald-200 font-medium">
                      {str}
                    </span>
                  ))}
                </div>
              </div>

              {rev.improvements && (
                <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-slate-200">
                  <span className="font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Constructive Note
                  </span>
                  <span>{rev.improvements}</span>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Submit Review Modal */}
      {isFormOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsFormOpen(false)}
          title="Submit Peer Evaluation"
          description="Evaluate a student teammate you worked with on a campus project."
        >
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Project
              </label>
              <select
                value={activeReviewProject?.id || ''}
                onChange={(e) => {
                  setSelectedProjectId(e.target.value);
                  const nextProj = selectableProjects.find((p) => p.id === e.target.value);
                  const nextTeammate = nextProj?.members.find(
                    (m) => m.studentId !== currentUser.id
                  );
                  setSelectedRevieweeId(nextTeammate?.studentId || '');
                }}
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] text-slate-100 focus:outline-none focus:border-violet-400"
                required
              >
                {selectableProjects.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#120d26] text-slate-100">
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Teammate to Evaluate
              </label>
              <select
                value={selectedRevieweeId || eligibleReviewees[0]?.id || ''}
                onChange={(e) => setSelectedRevieweeId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] text-slate-100 focus:outline-none focus:border-violet-400"
                required
              >
                {eligibleReviewees.length === 0 ? (
                  <option value="" className="bg-[#120d26] text-slate-400">
                    No other teammates on this project yet
                  </option>
                ) : (
                  eligibleReviewees.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#120d26] text-slate-100">
                      {s.name} ({s.department})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Performance Rating (1 to 5 Stars)
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 text-slate-300 hover:text-amber-400 transition-colors"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="font-mono text-xs font-bold text-slate-100 ml-2">
                  {rating} of 5 Stars
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Detailed Evaluation & Feedback *
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Describe their technical contributions, sprint reliability, and communication style..."
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Key Strengths (comma separated)
              </label>
              <input
                type="text"
                value={strengthsInput}
                onChange={(e) => setStrengthsInput(e.target.value)}
                placeholder="e.g. Problem solving, Git workflows, Punctuality"
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Constructive Advice for Future Projects
              </label>
              <input
                type="text"
                value={improvements}
                onChange={(e) => setImprovements(e.target.value)}
                placeholder="e.g. Keep team updated in chat more frequently"
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsFormOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Submit Peer Review
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
