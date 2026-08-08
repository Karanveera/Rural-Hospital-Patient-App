import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Bot, Send, AlertTriangle, Plus, MessageSquare, Stethoscope, Heart, Shield, Activity } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const PERSONAS = [
  { key: 'general', name: 'General Physician', desc: 'Holistic symptom assessment & primary care advice', icon: <Stethoscope size={18} /> },
  { key: 'cardiology', name: 'Cardiology Specialist', desc: 'Heart health, BP, palpitations & cardiovascular triage', icon: <Heart size={18} /> },
  { key: 'dermatology', name: 'Dermatologist', desc: 'Skin rash, allergies, lesions & topical care advice', icon: <Activity size={18} /> },
  { key: 'neurology', name: 'Neurology Specialist', desc: 'Headaches, migraines, nerve sensations & memory', icon: <Shield size={18} /> },
  { key: 'pediatrics', name: 'Pediatrician', desc: 'Infant/child illness, fevers & growth guidance', icon: <Bot size={18} /> }
];

const AIConsultationPage = () => {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [selectedPersona, setSelectedPersona] = useState('general');
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchSessions = async () => {
    try {
      const res = await axios.get('/api/aiconsultation/sessions');
      setSessions(res.data || []);
    } catch (err) {
      console.error('Fetch sessions error:', err);
    }
  };

  const loadSessionMessages = async (sessionId) => {
    try {
      const res = await axios.get(`/api/aiconsultation/session/${sessionId}/messages`);
      setActiveSessionId(sessionId);
      setSelectedPersona(res.data.session.specialist_persona);
      setMessages(res.data.messages || []);
    } catch (err) {
      setError('Failed to load chat history.');
    }
  };

  const handleStartNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
  };

  const handleSendSubmit = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userText = inputMsg;
    setInputMsg('');
    setError('');
    setLoading(true);

    // Optimistic UI append
    const tempUserMsg = { id: Date.now(), sender: 'user', content: userText };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const res = await axios.post('/api/aiconsultation/chat', {
        session_id: activeSessionId,
        specialist_persona: selectedPersona,
        message: userText
      });

      setActiveSessionId(res.data.session.id);
      setMessages(res.data.messages || []);
      fetchSessions();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to connect to Grok AI Consultation API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
      <div>
        <h2>xAI Grok Symptom Consultation</h2>
        <p style={{ color: 'var(--ink-muted)' }}>Specialist AI medical persona consultations powered by xAI Grok-4</p>
      </div>

      {/* Prominent Medical Disclaimer Banner */}
      <div
        style={{
          background: 'var(--accent-gold-light)',
          border: '1px solid rgba(201, 138, 43, 0.35)',
          borderRadius: 'var(--radius-md)',
          padding: '1rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}
      >
        <AlertTriangle size={28} style={{ color: 'var(--accent-gold)', shrink: 0 }} />
        <div>
          <strong style={{ color: 'var(--accent-gold)', display: 'block', fontSize: '0.95rem' }}>
            IMPORTANT MEDICAL DISCLAIMER
          </strong>
          <span style={{ fontSize: '0.88rem', color: 'var(--ink-main)', lineHeight: '1.4' }}>
            This AI symptom consultation tool is for informational and triage guidance only. It is not a substitute for professional medical diagnosis, advice, or emergency intervention. If experiencing severe chest pain or dyspnea, use our Emergency SOS button immediately.
          </span>
        </div>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />

      {/* Persona Selection Tabs */}
      {!activeSessionId && messages.length === 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Select Medical Specialist Persona</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {PERSONAS.map(p => (
              <div
                key={p.key}
                onClick={() => setSelectedPersona(p.key)}
                style={{
                  padding: '1.2rem',
                  borderRadius: 'var(--radius-md)',
                  border: selectedPersona === p.key ? '2px solid var(--primary-teal)' : '1px solid var(--border-hairline)',
                  background: selectedPersona === p.key ? 'var(--primary-light)' : '#ffffff',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-teal)', fontWeight: 600, marginBottom: '0.4rem' }}>
                  {p.icon} {p.name}
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', lineHeight: '1.4' }}>
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Chat Layout Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '1.5rem', minHeight: '520px' }}>
        {/* Chat History Sidebar */}
        <div className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column' }}>
          <button onClick={handleStartNewChat} className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem', padding: '0.6rem' }}>
            <Plus size={16} /> New Consultation
          </button>

          <h4 style={{ fontSize: '0.85rem', color: 'var(--ink-subtle)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            Previous Chats
          </h4>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {sessions.map(s => (
              <button
                key={s.id}
                onClick={() => loadSessionMessages(s.id)}
                style={{
                  textAlign: 'left',
                  padding: '0.65rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  background: activeSessionId === s.id ? 'var(--primary-light)' : 'transparent',
                  color: activeSessionId === s.id ? 'var(--primary-teal)' : 'var(--ink-main)',
                  fontWeight: activeSessionId === s.id ? 600 : 400,
                  fontSize: '0.88rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                <MessageSquare size={15} style={{ shrink: 0 }} />
                <span>{s.title}</span>
              </button>
            ))}

            {sessions.length === 0 && (
              <span style={{ fontSize: '0.85rem', color: 'var(--ink-subtle)', fontStyle: 'italic' }}>No previous conversations</span>
            )}
          </div>
        </div>

        {/* Chat Window */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', padding: '0', overflow: 'hidden' }}>
          {/* Header */}
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-light)', background: 'var(--paper-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Bot size={22} style={{ color: 'var(--primary-teal)' }} />
              <div>
                <strong style={{ fontSize: '1.05rem' }}>
                  {PERSONAS.find(p => p.key === selectedPersona)?.name || 'General Physician'}
                </strong>
                <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  xAI Grok-4 Engine Active
                </span>
              </div>
            </div>
          </div>

          {/* Messages Container */}
          <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', background: '#fafbfa', minHeight: '340px', maxHeight: '450px' }}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--ink-muted)', maxWidth: '400px' }}>
                <Bot size={42} style={{ color: 'var(--primary-teal)', marginBottom: '0.8rem' }} />
                <h4 style={{ marginBottom: '0.4rem' }}>Start Specialist Consultation</h4>
                <p style={{ fontSize: '0.88rem' }}>
                  Describe your symptoms, medical concerns, or questions to begin your consultation.
                </p>
              </div>
            )}

            {messages.map(m => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '80%',
                  background: m.sender === 'user' ? 'var(--primary-teal)' : '#ffffff',
                  color: m.sender === 'user' ? '#ffffff' : 'var(--ink-main)',
                  padding: '0.9rem 1.2rem',
                  borderRadius: m.sender === 'user' ? '18px 18px 2px 18px' : '18px 18px 18px 2px',
                  boxShadow: 'var(--shadow-sm)',
                  border: m.sender === 'user' ? 'none' : '1px solid var(--border-hairline)',
                  lineHeight: '1.55',
                  fontSize: '0.94rem'
                }}
              >
                {m.content}
              </div>
            ))}
            {loading && (
              <div style={{ alignSelf: 'flex-start', background: '#ffffff', padding: '0.8rem 1.2rem', borderRadius: '18px 18px 18px 2px', border: '1px solid var(--border-hairline)', fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                Grok AI is assessing your symptoms...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Message Input Box */}
          <form onSubmit={handleSendSubmit} style={{ padding: '1rem 1.2rem', borderTop: '1px solid var(--border-hairline)', background: '#ffffff', display: 'flex', gap: '0.8rem' }}>
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Describe your symptoms (e.g., mild fever, headache for 2 days)..."
              className="form-input"
              style={{ flex: 1 }}
            />
            <button type="submit" disabled={loading || !inputMsg.trim()} className="btn btn-primary" style={{ padding: '0.75rem 1.4rem' }}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AIConsultationPage;
