import React from 'react';

function ScoreCircle({ score }) {
  const radius = 30;
  const circ = 2 * Math.PI * radius;
  const pct = Math.min(Math.max(score, 0), 100);
  const dash = (pct / 100) * circ;
  const color = pct >= 80 ? '#22c55e' : pct >= 60 ? '#eab308' : '#f97316';
  const bgColor = pct >= 80 ? 'rgba(34,197,94,0.1)' : pct >= 60 ? 'rgba(234,179,8,0.1)' : 'rgba(249,115,22,0.1)';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: 80, height: 80, background: bgColor, borderRadius: '50%', padding: 4 }}>
      <svg width="80" height="80" className="absolute inset-0 -rotate-90" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
        <circle
          cx="40" cy="40" r={radius} fill="none"
          stroke={color} strokeWidth="6"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease' }}
        />
      </svg>
      <span className="text-sm font-black" style={{ color }}>{Math.round(pct)}%</span>
    </div>
  );
}

export default function RecommendationCard({ recommendation, requiredSkills = [], isInvited, onInvite, delay = 0 }) {
  const { student, score, reason, matchingSkills, missingSkills } = recommendation;

  if (!student) return null;

  const scorePct = typeof score === 'number' ? score : 0;
  const matching = matchingSkills || [];
  const missing = missingSkills || [];

  return (
    <div
      className="glass rounded-2xl p-5 border border-white/10 hover:border-primary-500/40 hover:-translate-y-2 transition-all duration-300 flex flex-col animate-slide-up"
      style={{ animationDelay: `${delay}s` }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold flex-shrink-0">
          {(student.name || '?').charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white text-sm truncate">{student.name}</p>
          <p className="text-white/50 text-xs">{student.department} · {student.year}</p>
          {student.college && <p className="text-white/30 text-xs truncate">{student.college}</p>}
        </div>
        <ScoreCircle score={scorePct} />
      </div>

      {/* Matching Skills */}
      {matching.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-semibold text-green-400 mb-1">✓ Matching Skills</p>
          <div className="flex flex-wrap gap-1">
            {matching.map(skill => (
              <span key={skill} className="px-2 py-0.5 rounded-full bg-green-500/15 border border-green-500/25 text-green-400 text-xs">{skill}</span>
            ))}
          </div>
        </div>
      )}

      {/* Missing Skills */}
      {missing.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-semibold text-orange-400 mb-1">✗ Missing Skills</p>
          <div className="flex flex-wrap gap-1">
            {missing.map(skill => (
              <span key={skill} className="px-2 py-0.5 rounded-full bg-orange-500/15 border border-orange-500/25 text-orange-400 text-xs">{skill}</span>
            ))}
          </div>
        </div>
      )}

      {/* Reason */}
      {reason && (
        <p className="text-white/40 text-xs italic leading-relaxed mb-4 flex-grow">{reason}</p>
      )}

      {/* Social links */}
      <div className="flex gap-2 mb-4">
        {student.githubUrl && (
          <a href={student.githubUrl} target="_blank" rel="noopener noreferrer"
            className="text-xs text-white/40 hover:text-white transition-colors px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10">
            🐙 GitHub
          </a>
        )}
        {student.linkedinUrl && (
          <a href={student.linkedinUrl} target="_blank" rel="noopener noreferrer"
            className="text-xs text-white/40 hover:text-white transition-colors px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10">
            💼 LinkedIn
          </a>
        )}
      </div>

      {/* Invite Button */}
      <button
        onClick={onInvite}
        disabled={isInvited}
        className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all ${
          isInvited
            ? 'bg-green-500/20 text-green-400 border border-green-500/30 cursor-default'
            : 'bg-gradient-to-r from-primary-600 to-accent-500 text-white hover:shadow-lg hover:shadow-primary-500/25'
        }`}
      >
        {isInvited ? '✓ Invited' : '📨 Send Invite'}
      </button>
    </div>
  );
}
