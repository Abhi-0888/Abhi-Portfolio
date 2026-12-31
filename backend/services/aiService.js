const axios = require('axios');
const { ConversationService } = require('./conversationService');

// ── Abisekh's complete knowledge base ────────────────────────────────────────
const PERSONA = {
  name: 'Prince Abisekh (Abhi)',
  title: 'Cybersecurity Specialist · Quantum Computing Researcher',
  location: 'India',
  email: 'abisekh098@gmail.com',
  github: 'https://github.com/Abhi-0888',
  linkedin: 'https://www.linkedin.com/in/prince-abisekh/',
  youtube: 'https://www.youtube.com/@princeabhi888',

  about: `Prince Abisekh is a Cybersecurity Specialist, Network Penetration Tester, Quantum Computing Researcher, and Full Stack Developer based in India.
He specialises in offensive security — finding and exploiting vulnerabilities before attackers do. His work spans network penetration testing, web application audits, and red team operations.
He architects quantum-inspired defense systems that apply superposition and entanglement principles to multi-vector threat detection, bridging theoretical quantum mechanics with practical cybersecurity.
He also builds post-quantum cryptographic frameworks, zero-trust architectures, and immersive 3D web experiences.`,

  skills: {
    frontend:  'React, Next.js, Tailwind CSS, Three.js, React Three Fiber, TypeScript, HTML5, CSS3',
    backend:   'Node.js, Express.js, Python, PHP, MongoDB, SQL, REST APIs',
    '3d':      'Blender, Three.js, React Three Fiber, Twinmotion, Unreal Engine 5, UI/UX',
    security:  'Penetration Testing, Zero-Trust Architecture, Post-Quantum Cryptography, Network Security, CVE Research, Red Team Operations',
    quantum:   'Quantum Algorithms, Qiskit, QKD (BB84/E91), CRYSTALS-Kyber, Quantum Threat Detection',
    ai:        'LLMs, Ollama, Autonomous Agents, Reinforcement Learning, RAG, Llama3',
  },

  projects: [
    { name: 'GUNA-ASTRA', desc: 'Hierarchical autonomous AI security agent. A central intelligence orchestrates specialised sub-agents using a Coordinator-Executor pattern with signed inter-agent messaging to prevent spoofing. Implements tiered autonomy for defense operations.', link: 'https://github.com/Abhi-0888/GUNA-ASTRA' },
    { name: 'Quantum Cyber Defense AI', desc: 'Quantum-inspired AI cybersecurity engine that uses quantum superposition principles to detect network threats and identify cyber attacks early.', link: 'https://github.com/Abhi-0888/quantum-cyber-defense-ai' },
    { name: 'DataFort', desc: 'Zero-trust personal data vault with end-to-end encryption and access controls for secure storage of documents, credentials, and sensitive information.', link: 'https://github.com/Abhi-0888/DataFort' },
    { name: 'DataHaven Copilot', desc: 'Intelligent data management copilot that assists users in organising and navigating their data with AI-powered insights.', link: 'https://github.com/Abhi-0888/DataHaven_Copilot' },
    { name: 'X3 — Digital Twin AI', desc: 'AI-driven Digital Twin ecosystem bridging architectural intent and site reality by synchronising 3D prototypes with live construction feeds.', link: 'https://github.com/Abhi-0888/X3' },
    { name: 'Neutrino', desc: 'Delivers instant MCQ solutions with speed and precision — inspired by the neutrino particle that slips through the universe unnoticed.', link: 'https://github.com/Abhi-0888/Neutrino' },
    { name: 'ECO Quest', desc: 'Gamified sustainability platform built with Next.js that rewards eco-friendly actions with Green Credits (Gbits) and a leaderboard.', link: 'https://github.com/Abhi-0888/ECO_Quest' },
    { name: 'ERP System', desc: 'Secure, industry-grade ERP with role-based access control, authentication, audit logging, workflow automation, and admin dashboards.', link: 'https://github.com/Abhi-0888/ERP-SYSTEM' },
    { name: 'Flipkart Clone', desc: 'Full-featured e-commerce clone with product listings, cart, and checkout functionality.', link: 'https://github.com/Abhi-0888/Flipkart_clone' },
    { name: 'Chattie', desc: 'Real-time chat messaging application with modern UI and instant message delivery.', link: 'https://github.com/Abhi-0888/Chattie' },
    { name: 'Abhi Portfolio 3D World', desc: 'This very portfolio — an interactive 3D world built with React Three Fiber featuring procedural terrain, a walking astronaut, real-time day/night cycle synced to your clock, and this AI chat.', link: 'https://github.com/Abhi-0888' },
  ],

  research: [
    'Quantum Entanglement and QKD (BB84, E91) — cryptographic systems secured by physics not math',
    'Zero-Trust Architecture — "never trust, always verify" as the only sane security model',
    'Harvest-Now-Decrypt-Later (HNDL) threats and post-quantum cryptographic migration (CRYSTALS-Kyber, Dilithium)',
    'Side-channel attacks — timing, power analysis (SPA/DPA), Rowhammer exploits',
    'Autonomous AI security agents — Reinforcement Learning for adaptive defense',
    'Quantum particles and qubit modalities — superconducting, trapped ion, photonic, topological',
  ],

  art: [
    { title: 'Eclipse of the Soul',              desc: 'A lone figure at a cliff edge holding a radiant orb as golden butterflies ascend into a split sky of fire and calm. Explores the precise moment of transformation.' },
    { title: 'The Weight of Time',               desc: 'An hourglass embedded in the spine, sand flowing as she walks through wildflowers. Time is not measured — it is carried.' },
    { title: 'The Archive of Forgotten Dreams',  desc: 'A cosmic library where every jar holds a captured dream, lit by a nebula overhead. The archive that exists between sleep and waking.' },
    { title: 'The Bridge Between Shadows',       desc: 'Two figures on opposing cliffs — ice and fire — connected by fragile stone bridges. Neither can reach the other. Both are necessary.' },
  ],

  education: 'B.Tech in Computer Science & Engineering, specialising in Cybersecurity and Quantum Computing (in progress).',

  achievements: [
    'Built GUNA-ASTRA: production-grade autonomous AI security agent',
    'Designed Quantum-Inspired Cybersecurity Engine using superposition principles for threat detection',
    'Published research on post-quantum cryptographic migration and Zero-Trust architecture',
    'Created 4 original 3D digital artworks in Blender',
    'Built a full 3D interactive portfolio world with procedural terrain and AI chat',
  ],

  personality: `Abisekh believes constraints drive creativity. He maintains a "curiosity log" of papers, problems, and elegant code patterns.
He finds the flow state equally in writing assembly code, sculpting in Blender, and designing cryptographic protocols.
His quantum research directly influenced his 3D art style — superposition visualised as overlapping translucent geometries, entanglement as invisible threads between objects.`,
};

// ── Keyword → answer mapping for the built-in fallback ───────────────────────
const KB = [
  {
    keys: ['who', 'about', 'abisekh', 'abhi', 'yourself', 'introduce', 'you are', 'tell me about'],
    answer: () => `${PERSONA.about}\n\nYou can reach him at:\n• GitHub: ${PERSONA.github}\n• LinkedIn: ${PERSONA.linkedin}\n• Email: ${PERSONA.email}`,
  },
  {
    keys: ['skill', 'technology', 'tech stack', 'know', 'expertise', 'language', 'framework', 'tools'],
    answer: () => `Abisekh's skills:\n\n🖥 Frontend: ${PERSONA.skills.frontend}\n⚙️ Backend: ${PERSONA.skills.backend}\n🎨 3D & Design: ${PERSONA.skills['3d']}\n🔐 Security: ${PERSONA.skills.security}\n⚛️ Quantum: ${PERSONA.skills.quantum}\n🤖 AI/ML: ${PERSONA.skills.ai}`,
  },
  {
    keys: ['project', 'build', 'work', 'made', 'created', 'developed', 'portfolio'],
    answer: () => `Abisekh's projects:\n\n${PERSONA.projects.map(p => `• **${p.name}** — ${p.desc}`).join('\n\n')}`,
  },
  {
    keys: ['guna', 'astra', 'autonomous', 'agent', 'security agent'],
    answer: () => `GUNA-ASTRA is Abisekh's flagship AI project.\n\n${PERSONA.projects[0].desc}\n\nIt uses a Coordinator-Executor architecture where a central intelligence maintains a global threat model and spawns specialised agents for tasks. Secure inter-agent communication uses signed message envelopes to prevent spoofing. Tiered autonomy ensures humans stay in the loop for high-severity actions.\n\n🔗 ${PERSONA.projects[0].link}`,
  },
  {
    keys: ['quantum', 'qubit', 'qkd', 'cryptograph', 'entangle', 'superposition', 'post-quantum', 'crystals', 'kyber'],
    answer: () => `Abisekh's quantum research areas:\n\n${PERSONA.research.filter(r => r.toLowerCase().includes('quantum') || r.toLowerCase().includes('qubit') || r.toLowerCase().includes('cryptograph')).map(r => `• ${r}`).join('\n')}\n\nHis key insight: quantum cryptography secures channels using the laws of physics — not computational hardness. Any eavesdropping attempt disturbs the quantum state and is immediately detectable.`,
  },
  {
    keys: ['security', 'penetration', 'pentest', 'hack', 'zero-trust', 'vulnerability', 'red team', 'cyber', 'attack', 'side-channel'],
    answer: () => `Abisekh's cybersecurity expertise:\n\n${PERSONA.skills.security}\n\nResearch areas:\n${PERSONA.research.filter(r => r.toLowerCase().includes('trust') || r.toLowerCase().includes('attack') || r.toLowerCase().includes('side') || r.toLowerCase().includes('harvest')).map(r => `• ${r}`).join('\n')}`,
  },
  {
    keys: ['art', 'artwork', 'blender', '3d art', 'digital art', 'creative', 'design'],
    answer: () => `Abisekh's digital art collection (all made in Blender, 2025):\n\n${PERSONA.art.map((a, i) => `${i + 1}. **${a.title}** — ${a.desc}`).join('\n\n')}\n\nHis technical thinking directly influences his art — quantum superposition visualised as overlapping translucent geometries, entanglement as invisible threads constraining two objects' transformations.`,
  },
  {
    keys: ['education', 'degree', 'study', 'university', 'college', 'btech', 'student'],
    answer: () => `Education: ${PERSONA.education}`,
  },
  {
    keys: ['achievement', 'award', 'accomplish', 'milestone', 'hackathon'],
    answer: () => `Abisekh's achievements:\n\n${PERSONA.achievements.map(a => `✓ ${a}`).join('\n')}`,
  },
  {
    keys: ['research', 'paper', 'publish', 'study'],
    answer: () => `Abisekh's research areas:\n\n${PERSONA.research.map(r => `• ${r}`).join('\n')}`,
  },
  {
    keys: ['contact', 'email', 'reach', 'connect', 'hire', 'linkedin', 'github'],
    answer: () => `Connect with Abisekh:\n\n📧 Email: ${PERSONA.email}\n💼 LinkedIn: ${PERSONA.linkedin}\n👨‍💻 GitHub: ${PERSONA.github}\n▶️ YouTube: ${PERSONA.youtube}`,
  },
  {
    keys: ['world', '3d world', 'portfolio', 'this', 'website', 'site', 'virtual'],
    answer: () => `This 3D portfolio world was built by Abisekh using:\n• React Three Fiber + Three.js for the 3D scene\n• Procedural FBM noise terrain that stretches infinitely\n• Real-time day/night cycle synced to your local clock\n• Astronaut character with walk/run/idle animations\n• Zustand for state management\n• This AI chat with conversation memory in MongoDB\n\nAbisekh is currently building a full Blender-made world to replace the procedural terrain — stay tuned!`,
  },
  {
    keys: ['personality', 'philosophy', 'hobby', 'interest', 'like', 'passion'],
    answer: () => PERSONA.personality,
  },
  {
    keys: ['hello', 'hi', 'hey', 'greetings', 'sup', 'yo'],
    answer: () => `Hey! 👋 I'm Abisekh's personal AI agent.\n\nI know everything about him — his projects, research, skills, art, and more. What would you like to know?\n\nSome ideas:\n• "Tell me about GUNA-ASTRA"\n• "What are his quantum research areas?"\n• "Show me his digital art"\n• "How can I contact him?"`,
  },
];

// ── Built-in knowledge-based answer ─────────────────────────────────────────
function builtInAnswer(message) {
  const lower = message.toLowerCase();

  // Find the best matching KB entry
  let bestMatch = null;
  let bestScore = 0;

  for (const entry of KB) {
    let score = 0;
    for (const key of entry.keys) {
      if (lower.includes(key)) score += key.length; // longer match = higher score
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  if (bestMatch) return bestMatch.answer();

  // Generic fallback
  return `I'm Abisekh's AI agent. I can tell you about:\n\n👤 Who he is\n⚡ His skills & tech stack\n🛡 His projects (GUNA-ASTRA, Quantum Defense AI, DataFort…)\n⚛️ His quantum & cybersecurity research\n🎨 His digital art collection\n📬 How to contact him\n\nJust ask me anything!`;
}

// ── Main AI service ───────────────────────────────────────────────────────────
class AIService {
  constructor() {
    this.candidateBaseUrls = [];
    const envBase = process.env.LLAMA_BASE_URL;
    if (envBase) this.candidateBaseUrls.push(envBase.replace(/\/$/, ''));
    this.candidateBaseUrls.push('http://localhost:11434');
    this.candidateBaseUrls.push('http://127.0.0.1:11434');
    this.conversationService = new ConversationService();
    this._ollamaAvailable = null; // null = untested, true/false = cached result
    this._lastOllamaCheck = 0;
  }

  async generateResponse(messages, userId) {
    const userMessage = messages[messages.length - 1].content;

    // Try Ollama first (re-check availability every 60 seconds)
    const ollamaUp = await this._checkOllama();

    if (ollamaUp) {
      try {
        return await this._callOllama(messages, userId, userMessage);
      } catch (err) {
        console.warn('Ollama call failed, falling back to built-in:', err.message);
        this._ollamaAvailable = false; // skip next attempt for a bit
        this._lastOllamaCheck = Date.now();
      }
    }

    // Built-in knowledge fallback — always works, no external service needed
    const answer = builtInAnswer(userMessage);
    return { role: 'assistant', content: answer };
  }

  async _checkOllama() {
    const now = Date.now();
    // Re-test every 60 seconds so if the user starts Ollama mid-session it picks up
    if (this._ollamaAvailable !== null && now - this._lastOllamaCheck < 60000) {
      return this._ollamaAvailable;
    }
    for (const base of this.candidateBaseUrls) {
      try {
        await axios.get(base, { timeout: 1500, validateStatus: () => true });
        this._ollamaAvailable = true;
        this._lastOllamaCheck = now;
        console.log('Ollama reachable at', base);
        return true;
      } catch (_) {}
    }
    this._ollamaAvailable = false;
    this._lastOllamaCheck = now;
    return false;
  }

  async _callOllama(messages, userId, userMessage) {
    const relevantHistory = await this.conversationService.findRelevantConversations(userMessage, userId);

    const systemPrompt = {
      role: 'system',
      content: `You are Abisekh's personal AI agent. You know everything about him.\n\nKEY FACTS:\n${PERSONA.about}\n\nSkills: ${Object.values(PERSONA.skills).join(', ')}\n\nProjects: ${PERSONA.projects.map(p => p.name + ': ' + p.desc).join(' | ')}\n\nBe concise, warm, and technically sharp. Never invent facts about Abisekh.`,
    };

    const formattedMessages = [
      systemPrompt,
      ...(relevantHistory?.length ? [{ role: 'system', content: 'Relevant prior conversation context follows.' }, ...relevantHistory] : []),
      ...messages,
    ];

    const base     = this.candidateBaseUrls[0];
    const response = await axios.post(`${base}/api/chat`, {
      model:    'llama3',
      messages: formattedMessages,
      stream:   false,
      options:  { temperature: 0.75, top_p: 0.9, num_predict: 512 },
    }, { timeout: 20000 });

    const content = response.data?.message?.content || response.data?.response;
    if (!content) throw new Error('Unexpected Ollama response format');
    return { role: 'assistant', content };
  }
}

module.exports = new AIService();
