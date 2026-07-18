import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const STATS = [
  { value: '500+', label: 'Students' },
  { value: '150+', label: 'Projects' },
  { value: '95%', label: 'Match Accuracy' },
  { value: '50+', label: 'Teams Formed' },
];

const FEATURES = [
  {
    icon: '🤖',
    title: 'AI Skill Matching',
    desc: 'Our weighted algorithm analyzes 14+ technical and soft skills to find your perfect teammates automatically.',
  },
  {
    icon: '⚡',
    title: 'Smart Recommendations',
    desc: 'Get ranked teammate suggestions with compatibility scores and detailed skill breakdowns instantly.',
  },
  {
    icon: '📊',
    title: 'Team Analytics',
    desc: 'Visualize your team\'s skill radar, identify gaps, and track project progress with rich dashboards.',
  },
];

const STEPS = [
  { num: '01', title: 'Create Your Profile', desc: 'Rate your technical and soft skills, add your GitHub and LinkedIn, and set your learning goals.' },
  { num: '02', title: 'Post or Browse Projects', desc: 'Create a project with required skills or browse existing ones across all engineering domains.' },
  { num: '03', title: 'AI Finds Your Team', desc: 'Our engine recommends the best candidates. Send invites and build your dream team.' },
];

// Animated neural network canvas
function NeuralCanvas() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const nodes = Array.from({ length: 22 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 3 + 2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      nodes.forEach(n => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      });
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(96,165,250,${0.18 - dist / 900})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }
      nodes.forEach(n => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(96,165,250,0.7)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + 3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(96,165,250,0.2)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full opacity-60 pointer-events-none"
    />
  );
}

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen text-white overflow-x-hidden" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
      {/* Floating orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-96 h-96 rounded-full opacity-20 animate-float"
          style={{ background: 'radial-gradient(circle, #3b82f6, transparent)', top: '-10%', left: '-5%', animationDelay: '0s' }} />
        <div className="absolute w-80 h-80 rounded-full opacity-15 animate-float"
          style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)', top: '40%', right: '-8%', animationDelay: '2s' }} />
        <div className="absolute w-64 h-64 rounded-full opacity-15 animate-float"
          style={{ background: 'radial-gradient(circle, #ec4899, transparent)', bottom: '10%', left: '30%', animationDelay: '4s' }} />
      </div>

      {/* Navbar area */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🧠</span>
          <span className="text-xl font-bold gradient-text">CollaborateAI</span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/collaborate/auth/student')}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-all"
          >
            Student Login
          </button>
          <button
            onClick={() => navigate('/collaborate/auth/faculty')}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-white/10 hover:bg-white/20 text-white transition-all border border-white/20"
          >
            Faculty Login
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <NeuralCanvas />
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/20 border border-primary-500/30 text-primary-300 text-sm font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse"></span>
            AI-Powered Team Formation Platform
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
            Find Your{' '}
            <span className="gradient-text">Perfect Team</span>
            {' '}with AI
          </h1>
          <p className="text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            CollaborateAI uses intelligent skill matching to pair engineering students with compatible teammates.
            Build stronger teams, deliver better projects.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/collaborate/auth/student')}
              id="cta-student"
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-primary-600 to-accent-500 text-white font-bold text-lg hover:shadow-lg hover:shadow-primary-500/25 hover:-translate-y-1 transition-all duration-300"
            >
              I'm a Student →
            </button>
            <button
              onClick={() => navigate('/collaborate/auth/faculty')}
              id="cta-faculty"
              className="px-8 py-4 rounded-xl glass text-white font-bold text-lg hover:-translate-y-1 transition-all duration-300 border border-white/20"
            >
              I'm a Faculty
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((s, i) => (
            <div key={i} className="text-center glass rounded-2xl p-6 animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="text-3xl font-black gradient-text mb-1">{s.value}</div>
              <div className="text-white/50 text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-4">Why <span className="gradient-text">CollaborateAI?</span></h2>
            <p className="text-white/50 max-w-xl mx-auto">Powered by machine learning to make team formation smarter, faster, and more effective.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {FEATURES.map((f, i) => (
              <div key={i} className="glass rounded-2xl p-8 hover:-translate-y-2 transition-all duration-300 border border-white/10 hover:border-primary-500/40 group animate-slide-up" style={{ animationDelay: `${i * 0.15}s` }}>
                <div className="text-5xl mb-4">{f.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3 group-hover:gradient-text transition-all">{f.title}</h3>
                <p className="text-white/50 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-4">How It <span className="gradient-text">Works</span></h2>
            <p className="text-white/50">Get matched with your ideal team in three simple steps.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-primary-500/40 to-accent-500/40"></div>
            {STEPS.map((step, i) => (
              <div key={i} className="text-center relative animate-slide-up" style={{ animationDelay: `${i * 0.2}s` }}>
                <div className="w-24 h-24 rounded-full glass border border-primary-500/40 flex items-center justify-center mx-auto mb-6 relative z-10">
                  <span className="text-2xl font-black gradient-text">{step.num}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center glass rounded-3xl p-12 border border-white/10">
          <h2 className="text-3xl font-black mb-4">Ready to <span className="gradient-text">Build Your Team?</span></h2>
          <p className="text-white/50 mb-8">Join hundreds of engineering students already using CollaborateAI to find their perfect teammates.</p>
          <button
            onClick={() => navigate('/collaborate/auth/student')}
            className="px-10 py-4 rounded-xl bg-gradient-to-r from-primary-600 to-accent-500 text-white font-bold text-lg hover:shadow-lg hover:shadow-primary-500/25 hover:-translate-y-1 transition-all duration-300"
          >
            Get Started Free →
          </button>
        </div>
      </section>

      <footer className="text-center py-8 text-white/30 text-sm border-t border-white/10">
        © 2026 CollaborateAI — AI-Powered Team Formation for Engineers
      </footer>
    </div>
  );
}
