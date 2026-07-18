import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCollaborate } from '../../context/CollaborateContext';
import CollaborateNavbar from '../../components/collaborate/CollaborateNavbar';
import TeamSkillChart from '../../components/collaborate/TeamSkillChart';

const COLS = ['todo', 'inprogress', 'done'];
const COL_LABELS = { todo: '📋 To Do', inprogress: '⚡ In Progress', done: '✅ Done' };

export default function TeamDashboard() {
  const { id } = useParams();
  const { token, loading, user, API } = useCollaborate();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [messages, setMessages] = useState([]);
  const [msgInput, setMsgInput] = useState('');
  const [pageLoading, setPageLoading] = useState(true);
  const [newTask, setNewTask] = useState({ title: '', assignee: '' });
  const [showTaskModal, setShowTaskModal] = useState(false);
  const chatRef = useRef(null);
  const pollRef = useRef(null);

  useEffect(() => {
    if (!loading && !token) navigate('/collaborate/auth/student');
  }, [loading, token, navigate]);

  useEffect(() => {
    if (token) fetchTeam();
    return () => clearInterval(pollRef.current);
  }, [token]);

  const fetchTeam = async () => {
    setPageLoading(true);
    try {
      const endpoint = id ? `/teams/${id}` : '/teams/my';
      const res = await API.get(endpoint);
      setTeam(res.data);
      setTasks(res.data.tasks || []);
      const teamId = res.data._id;
      fetchChat(teamId);
      pollRef.current = setInterval(() => fetchChat(teamId), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  };

  const fetchChat = async (teamId) => {
    try {
      const res = await API.get(`/chat/${teamId}`);
      setMessages(res.data);
      setTimeout(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, 100);
    } catch {}
  };

  const sendMessage = async () => {
    if (!msgInput.trim() || !team) return;
    const text = msgInput.trim();
    setMsgInput('');
    try {
      await API.post(`/chat/${team._id}`, { message: text });
      fetchChat(team._id);
    } catch {}
  };

  const moveTask = async (taskId, newStatus) => {
    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t));
    try {
      await API.put(`/teams/${team._id}/tasks/${taskId}`, { status: newStatus });
    } catch {}
  };

  const addTask = async () => {
    if (!newTask.title.trim()) return;
    try {
      const res = await API.post(`/teams/${team._id}/tasks`, { ...newTask, status: 'todo' });
      setTasks(prev => [...prev, res.data]);
      setNewTask({ title: '', assignee: '' });
      setShowTaskModal(false);
    } catch {}
  };

  const strengthScore = team?.strengthScore || 72;

  if (pageLoading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)' }}>
      <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!team) return (
    <div className="min-h-screen flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)' }}>
      <div className="text-center">
        <div className="text-5xl mb-4">👥</div>
        <h2 className="text-xl font-bold mb-2">No team found</h2>
        <p className="text-white/40 text-sm">You haven't joined a team yet.</p>
        <button onClick={() => navigate('/collaborate/projects')} className="mt-4 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm">Browse Projects</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen text-white" style={{ background: 'linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)' }}>
      <CollaborateNavbar />
      <div className="pt-20 max-w-7xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="glass rounded-2xl p-6 border border-white/10 mb-8 animate-fade-in flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-white">{team.name || 'My Team'}</h1>
            <p className="text-white/50 text-sm mt-1">Project: <span className="text-primary-400">{team.projectId?.title || 'Untitled'}</span></p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-3xl font-black gradient-text">{strengthScore}%</div>
              <div className="text-white/40 text-xs">Team Strength</div>
            </div>
            <div className="w-16 h-16 rounded-full relative flex items-center justify-center" style={{ background: `conic-gradient(#3b82f6 ${strengthScore * 3.6}deg, rgba(255,255,255,0.1) 0)` }}>
              <div className="w-12 h-12 rounded-full" style={{ background: '#0f172a' }} />
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">

            {/* Members */}
            <div className="glass rounded-2xl p-6 border border-white/10 animate-slide-up">
              <h2 className="text-lg font-bold text-white mb-4">Team Members</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {(team.members || []).map((m, i) => (
                  <div key={m._id || i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {(m.name || '?').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{m.name}</p>
                      <p className="text-white/40 text-xs">{m.department} · {m.year}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Skill Chart */}
            {team.members && team.members.length > 0 && (
              <div className="glass rounded-2xl p-6 border border-white/10 animate-slide-up">
                <h2 className="text-lg font-bold text-white mb-4">Team Skill Radar</h2>
                <TeamSkillChart members={team.members} />
              </div>
            )}

            {/* Kanban */}
            <div className="glass rounded-2xl p-6 border border-white/10 animate-slide-up">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-white">Task Board</h2>
                <button onClick={() => setShowTaskModal(true)} className="px-3 py-1.5 rounded-lg bg-primary-600 text-white text-xs font-medium hover:bg-primary-500 transition-all">
                  + Add Task
                </button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {COLS.map(col => (
                  <div key={col} className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <p className="text-xs font-bold text-white/60 mb-3">{COL_LABELS[col]}</p>
                    <div className="space-y-2 min-h-16">
                      {tasks.filter(t => t.status === col).map(task => (
                        <div key={task._id} className="p-3 rounded-lg glass border border-white/10 group">
                          <p className="text-xs font-medium text-white mb-1">{task.title}</p>
                          {task.assignee && <p className="text-xs text-white/40 mb-2">→ {task.assignee}</p>}
                          <div className="flex gap-1">
                            {COLS.filter(c => c !== col).map(c => (
                              <button key={c} onClick={() => moveTask(task._id, c)}
                                className="text-xs px-1.5 py-0.5 rounded bg-white/10 text-white/50 hover:bg-primary-600/30 hover:text-primary-400 transition-all">
                                {c === 'todo' ? '←' : c === 'inprogress' ? '→' : '✓'}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chat */}
          <div className="glass rounded-2xl border border-white/10 flex flex-col h-[600px] animate-slide-up">
            <div className="p-4 border-b border-white/10">
              <h2 className="font-bold text-white">💬 Team Chat</h2>
            </div>
            <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="text-center text-white/30 text-sm py-8">No messages yet. Start chatting!</div>
              ) : messages.map((msg, i) => (
                <div key={i} className={`flex flex-col ${msg.sender?._id === user?._id ? 'items-end' : 'items-start'}`}>
                  <span className="text-xs text-white/30 mb-1">{msg.sender?.name || 'Unknown'}</span>
                  <div className={`px-3 py-2 rounded-xl text-sm max-w-[85%] ${msg.sender?._id === user?._id ? 'bg-primary-600 text-white' : 'bg-white/10 text-white/80'}`}>
                    {msg.message}
                  </div>
                  <span className="text-xs text-white/20 mt-0.5">{msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-white/10 flex gap-2">
              <input
                value={msgInput}
                onChange={e => setMsgInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 text-sm focus:outline-none focus:border-primary-500 transition-all"
              />
              <button onClick={sendMessage} className="px-3 py-2 rounded-xl bg-primary-600 text-white hover:bg-primary-500 transition-all">
                ➤
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="glass rounded-2xl p-6 border border-white/20 w-full max-w-sm mx-4 animate-slide-up">
            <h3 className="text-lg font-bold text-white mb-4">Add New Task</h3>
            <div className="space-y-3">
              <input
                value={newTask.title}
                onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))}
                placeholder="Task title..."
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 text-sm"
              />
              <input
                value={newTask.assignee}
                onChange={e => setNewTask(p => ({ ...p, assignee: e.target.value }))}
                placeholder="Assignee name (optional)"
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 text-sm"
              />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowTaskModal(false)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-white text-sm hover:bg-white/20">Cancel</button>
              <button onClick={addTask} className="flex-1 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-bold hover:bg-primary-500">Add Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
