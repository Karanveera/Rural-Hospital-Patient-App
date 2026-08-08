const express = require('express');
const router = express.Router();
const axios = require('axios');
const { dbGet, dbRun, dbAll } = require('../database');
const { verifyAccessToken, requireRole } = require('../middleware/auth');

const SPECIALIST_PERSONAS = {
  general: {
    name: 'General Physician',
    systemPrompt: 'You are a warm, attentive General Physician AI consultant at HealNova. Assess patient symptoms holistically, explain potential common causes clearly, offer home care advice, recommend relevant diagnostic tests or lifestyle adjustments, and recommend when to seek emergency or specialist care. Always maintain an empathetic tone.'
  },
  cardiology: {
    name: 'Cardiology Specialist',
    systemPrompt: 'You are an experienced Senior Cardiologist AI at HealNova. Provide medical insights regarding blood pressure, heart palpitations, chest tightness, cholesterol management, and cardiovascular risk factors. Provide clear preventive cardiac guidance while advising emergency evaluation for acute symptoms like radiating chest pain or shortness of breath.'
  },
  dermatology: {
    name: 'Dermatologist',
    systemPrompt: 'You are a Board-Certified Dermatologist AI at HealNova. Evaluate skin conditions, rashes, eczema, acne, allergic reactions, and lesion descriptions. Ask clarifying questions regarding onset, duration, itchiness, or spreading, and offer soothing topical care advice.'
  },
  neurology: {
    name: 'Neurology Specialist',
    systemPrompt: 'You are a Consultant Neurologist AI at HealNova. Assess headache patterns, migraines, nerve sensation issues, memory concerns, and motor symptoms with clinical precision. Recommend headache diaries, hydration, stress management, and physician evaluation.'
  },
  pediatrics: {
    name: 'Pediatric Specialist',
    systemPrompt: 'You are a compassionate Pediatrician AI at HealNova. Answer questions regarding childhood illnesses, fever management, immunizations, growth milestones, and pediatric nutrition with gentle, practical guidance for parents.'
  }
};

// Fallback responses when GROK_API_KEY is not set
function getFallbackReply(personaKey, userMessage) {
  const msg = userMessage.toLowerCase();
  if (personaKey === 'cardiology') {
    if (msg.includes('chest') || msg.includes('pain') || msg.includes('pressure')) {
      return "Cardiology Assessment:\nChest discomfort can stem from several sources ranging from muscle strain and acid reflux to cardiac origin. If you experience severe radiating pain, shortness of breath, or cold sweats, please activate our SOS Emergency button immediately. For non-acute sensations, an ECG test with Dr. Marcus Vance is recommended.";
    }
    return "Cardiology Insights:\nMaintaining optimal cardiovascular health involves regular aerobic activity (150 mins/week), limiting sodium intake under 2,000mg/day, and monitoring resting blood pressure. I suggest scheduling a routine cardiac checkup if you experience flutterings or fatigue.";
  } else if (personaKey === 'dermatology') {
    return "Dermatology Advice:\nFor localized skin redness, mild rashes, or irritation, apply a cool damp compress and a mild fragrance-free moisturizer. Avoid scratching or using harsh exfoliants. If you notice spreading, oozing, or systemic symptoms like fever, schedule a consultation with Dr. Elena Rostova.";
  } else if (personaKey === 'neurology') {
    return "Neurology Evaluation:\nHeadaches and dizziness can often be triggered by dehydration, tension, sleep deprivation, or eye strain. Ensure adequate hydration (2.5L water daily) and reduce screen time. If headaches are sudden, unusually severe ('thunderclap'), or accompanied by visual changes, seek immediate emergency care.";
  } else if (personaKey === 'pediatrics') {
    return "Pediatric Guidance:\nFor infant/child fever, ensure proper hydration with oral rehydration solutions, keep the child in light clothing, and monitor temperature regularly. Always verify dosage with a pediatrician before administering infant antipyretics like acetaminophen.";
  }

  // Default General Physician
  return "General Physician Assessment:\nBased on your reported symptoms, it is important to monitor how long these sensations persist and notice any secondary signs like fever or fatigue. Get plenty of rest, stay well-hydrated, and track your symptoms. If symptoms escalate or persist beyond 48 hours, please book an appointment with our primary care doctors.";
}

// Get patient's chat sessions
router.get('/sessions', verifyAccessToken, requireRole('patient'), async (req, res) => {
  try {
    const sessions = await dbAll(
      'SELECT * FROM chat_sessions WHERE patient_id = ? ORDER BY updated_at DESC',
      [req.user.id]
    );
    return res.json(sessions);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch chat sessions.' });
  }
});

// Get messages for a session
router.get('/session/:id/messages', verifyAccessToken, requireRole('patient'), async (req, res) => {
  try {
    const session = await dbGet('SELECT * FROM chat_sessions WHERE id = ? AND patient_id = ?', [req.params.id, req.user.id]);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const messages = await dbAll('SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC', [session.id]);
    return res.json({ session, messages });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch chat messages.' });
  }
});

// Create new session or send message
router.post('/chat', verifyAccessToken, requireRole('patient'), async (req, res) => {
  try {
    const { session_id, specialist_persona, message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message content is required.' });

    const personaKey = (specialist_persona && SPECIALIST_PERSONAS[specialist_persona]) ? specialist_persona : 'general';
    const personaObj = SPECIALIST_PERSONAS[personaKey];

    let activeSessionId = session_id;

    // Create session if not exists
    if (!activeSessionId) {
      const title = message.length > 35 ? message.substring(0, 35) + '...' : message;
      const result = await dbRun(
        'INSERT INTO chat_sessions (patient_id, specialist_persona, title) VALUES (?, ?, ?)',
        [req.user.id, personaKey, title]
      );
      activeSessionId = result.lastID;
    }

    // Save user message
    await dbRun(
      'INSERT INTO chat_messages (session_id, sender, content) VALUES (?, ?, ?)',
      [activeSessionId, 'user', message]
    );

    // Fetch conversation history for prompt context
    const history = await dbAll('SELECT sender, content FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC', [activeSessionId]);

    let assistantReply = '';
    const grokApiKey = process.env.GROK_API_KEY;

    if (grokApiKey && grokApiKey.trim().length > 0 && grokApiKey !== 'your_grok_xai_api_key_here') {
      try {
        const grokMessages = [
          { role: 'system', content: personaObj.systemPrompt },
          ...history.map(m => ({
            role: m.sender === 'user' ? 'user' : 'assistant',
            content: m.content
          }))
        ];

        const grokResponse = await axios.post(
          'https://api.x.ai/v1/chat/completions',
          {
            model: 'grok-4',
            messages: grokMessages,
            temperature: 0.5,
            max_tokens: 600
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${grokApiKey}`
            },
            timeout: 12000
          }
        );

        if (grokResponse.data && grokResponse.data.choices && grokResponse.data.choices[0]) {
          assistantReply = grokResponse.data.choices[0].message.content;
        } else {
          assistantReply = getFallbackReply(personaKey, message);
        }
      } catch (grokErr) {
        console.error('[Grok API Error - using fallback]:', grokErr.response?.data || grokErr.message);
        assistantReply = getFallbackReply(personaKey, message);
      }
    } else {
      // Fallback
      assistantReply = getFallbackReply(personaKey, message);
    }

    // Save assistant reply
    await dbRun(
      'INSERT INTO chat_messages (session_id, sender, content) VALUES (?, ?, ?)',
      [activeSessionId, 'assistant', assistantReply]
    );

    // Update session timestamp
    await dbRun('UPDATE chat_sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [activeSessionId]);

    const updatedSession = await dbGet('SELECT * FROM chat_sessions WHERE id = ?', [activeSessionId]);
    const updatedMessages = await dbAll('SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC', [activeSessionId]);

    return res.json({
      session: updatedSession,
      messages: updatedMessages,
      disclaimer: 'DISCLAIMER: This AI symptom consultation is for informational and triage support only. It is not a substitute for professional medical advice, diagnosis, or treatment.'
    });
  } catch (err) {
    console.error('Chat Error:', err);
    return res.status(500).json({ error: 'Failed to process AI consultation chat.' });
  }
});

module.exports = router;
