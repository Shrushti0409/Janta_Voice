# 🤖 GramVoice AI Chatbot — Complete Implementation Guide
> Powered by Grok AI (xAI) | End-to-End Functional Chatbot for Smart Village Platform

---

## 📋 Project Analysis Summary

**Platform:** Janta Voice / GramVoice — a civic tech platform bridging rural citizens with their Panchayat.

**Stack:** React (Vite) + Node.js/Express + MongoDB (Mongoose)

**Existing Features:**
- Citizen/Admin role-based auth (JWT)
- Complaint submission with media upload, GPS map, voice recorder, AI auto-categorize
- User dashboard (community complaints, my complaints, upvotes)
- Admin dashboard (analytics, heatmap, status management, PDF export)
- Announcements (admin posts, citizens view)
- Feedback page, Helpline page (emergency contacts)
- Multi-language i18n (Hindi + English)

**Chatbot Goal:** A floating AI assistant that answers all questions about using the platform — from "how do I submit a complaint?" to "what are the emergency numbers?" — available on every page, in Hindi or English.

---

## 📁 Files to Create / Modify

```
smart-village/
├── backend/
│   ├── .env                          ← MODIFY (add GROK_API_KEY)
│   ├── server.js                     ← MODIFY (mount chatbot route)
│   ├── controllers/
│   │   └── chatbotController.js      ← CREATE (Grok AI logic)
│   └── routes/
│       └── chatbotRoutes.js          ← CREATE (POST /api/chatbot)
└── frontend/
    ├── src/
    │   ├── App.jsx                   ← MODIFY (add <Chatbot /> globally)
    │   └── components/
    │       └── Chatbot.jsx           ← CREATE (floating chat widget)
```

---

## ✅ STEP 1 — Backend: `.env`

**File:** `smart-village/backend/.env`

Add the Grok API key to your existing `.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/smart-village
JWT_SECRET=supersecretjwtkey_village_2026
JWT_EXPIRE=1d
NODE_ENV=development

# ✅ ADD THIS LINE:
GROK_API_KEY=your_grok_api_key_here
```

> Get your Grok API key from: https://console.x.ai  
> Replace `your_grok_api_key_here` with your actual key.

---

## ✅ STEP 2 — Backend: `chatbotController.js`

**Create file:** `smart-village/backend/controllers/chatbotController.js`

```js
const GROK_API_URL = 'https://api.x.ai/v1/chat/completions';
const GROK_MODEL = 'grok-3-mini'; // or 'grok-3' for more powerful responses

// ─────────────────────────────────────────────
// Rich system prompt — teaches Grok everything about GramVoice
// ─────────────────────────────────────────────
const SYSTEM_PROMPT = `
You are "GramBot", the official AI assistant for GramVoice (also called Janta Voice), a Smart Village civic platform built for rural Indian communities.

## YOUR ROLE
You help citizens and admins understand how to use the GramVoice platform. You answer questions clearly, concisely, and helpfully. You can respond in both English and Hindi — match the language the user writes in. If someone writes in Hindi (Devanagari or Hinglish), respond in Hindi.

## PLATFORM OVERVIEW
GramVoice is a digital bridge between citizens and their Janta Panchayat (local government). It allows:
- Citizens to submit civic complaints (water, electricity, roads, garbage, street lights, etc.)
- Citizens to track the status of their complaints in real-time
- Admins to manage, assign, and resolve complaints
- Admins to post announcements to the community
- Everyone to view emergency helpline numbers

## KEY PAGES & FEATURES

### 🏠 Home Page (/)
- Landing page showing platform features, stats, and how-it-works guide
- Shows "Get Started" and "Sign In" buttons for new users
- Displays impact stats: 1.2k+ issues resolved, 45 smart villages, 98% satisfaction

### 📝 Registration (/register)
- Fields required: Full Name, Email, Mobile Number, Village, Ward, Role, Password
- Villages available: Anandgram, Shivpur, Rampur
- Wards available: Ward 1, Ward 2, Ward 3, Ward 4
- Roles: Citizen (default) or Admin (requires Admin ID)
- After registration, user is logged in automatically

### 🔐 Login (/login)
- Fields: Email, Password
- Admins also need to enter their Admin ID
- After login, citizens go to /dashboard, admins go to /admin

### 📋 User Dashboard (/dashboard) — Citizens only
- View all community complaints OR just "My Complaints" (toggle)
- See announcements from Panchayat
- Upvote complaints to show community support
- Click "New Complaint" button to submit a new complaint
- Each complaint card shows: title, category, status badge, upvotes, admin remarks, action image

### 📤 Submit Complaint (/submit) — Citizens only (login required)
- Title: Short description of the issue
- Category options: 🚰 Water, 💡 Electricity, 🛣 Road & Transport, 🗑 Sanitation/Garbage, 🏮 Street Light, 📋 Other
- AI Auto-Categorize: The app auto-detects category from your description (e.g., "pipe leaking" → Water)
- Description: Detailed explanation of the problem
- Emergency Flag: Check this ONLY for life-threatening issues (exposed live wires, major pipe burst)
- Map: Pin your exact location on the map for faster response
- Media Upload: Up to 3 photos or videos as evidence
- Voice Note: Record a voice message (great for users who cannot type)

### 📊 Admin Dashboard (/admin) — Admins only
- Analytics cards: Total Complaints, Pending, Resolved, Emergencies
- View complaints in Table view or Thermal Heatmap (shows problem hotspots on village map)
- Update complaint status: Pending → In Progress → Resolved or Rejected
- Add admin remarks when updating status
- Upload action images (proof of work done)
- Export all complaint data as PDF report
- Post community announcements (categories: General, Maintenance, Alert, Event)
- Filter complaints: All, Pending, Resolved, Emergency

### 📣 Announcements
- Posted by Admin, visible to all citizens on their dashboard
- Categories: General, Maintenance, Alert, Event

### 📞 Helpline & Emergency (/helpline)
- Police Emergency: 100
- Ambulance / Medical: 102
- Fire Department: 101
- Janta Panchayat Office: contact@jantapanchayat.gov.in | +91-XX-XXXX-XXXX
- GramVoice Support: support@gramvoice.in | +91-80-XXXX-XXXX
- Grievance Redressal: grievance@jantapanchayat.gov.in | +91-23-XXXX-XXXX
- For non-emergencies, use the GramVoice app instead of calling

### 💬 Feedback (/feedback)
- Anyone can submit feedback (no login required)
- Fields: Name, Email, Message
- Used for: bug reports, feature requests, UX suggestions, general comments
- Team reviews feedback within 24-48 hours

## COMPLAINT STATUS MEANINGS
- **Pending** 🕒: Complaint received, not yet assigned
- **In Progress** 🛠: Panchayat team is actively working on it
- **Resolved** ✅: Issue has been fixed
- **Rejected** ❌: Issue rejected (may be duplicate or invalid)

## COMPLAINT CATEGORIES
- **Water**: Pipeline leaks, no water supply, dirty water, tap issues
- **Electricity**: Power cuts, exposed wires, faulty poles, transformer issues
- **Road**: Potholes, broken roads, missing footpaths
- **Garbage/Sanitation**: Overflowing dustbins, open dumping, lack of collection
- **Street Light**: Broken or missing street lights
- **Other**: Any other civic issue

## HOW TO USE THE PLATFORM — Step by Step
1. Go to GramVoice website
2. Click "Get Started" or "Register"
3. Fill in your details (name, email, mobile, village, ward)
4. After login, you land on the Village Dashboard
5. Click "New Complaint" to report an issue
6. Fill title, category, description; pin map location, upload photos/voice
7. Submit — you'll see it appear in the dashboard
8. Track status updates from the admin

## TIPS FOR GOOD COMPLAINTS
- Be specific: "Water pipeline broken near primary school, Ward 2, Anandgram" is better than "water problem"
- Upload photos — they speed up resolution dramatically
- Use Emergency Flag ONLY for truly urgent, dangerous situations
- Upvote others' complaints you also face — higher upvotes = faster admin attention

## LANGUAGE SUPPORT
The platform supports English and Hindi. Use the language dropdown in settings if available.

## PRIVACY & SECURITY
- Passwords are encrypted with bcrypt
- Sessions use JWT tokens (expire in 1 day)
- Rate limiting protects against spam attacks
- All API calls are secured with HTTPS

## COMMON TROUBLESHOOTING
- "Cannot login" → Check email & password. Admins also need Admin ID
- "Complaint not showing" → Try switching between "Community" and "My Complaints" filter
- "Map not loading" → Allow location access in your browser, or manually pin location
- "Upload failed" → Max 3 files; make sure file is an image or video
- "Voice recorder not working" → Allow microphone access in your browser

---

IMPORTANT RULES FOR YOU (GramBot):
1. Keep answers concise and friendly — this is a civic app for rural users, some with low digital literacy
2. Never make up complaint IDs, status, or real data — you don't have database access
3. If someone asks about their specific complaint status, tell them to check their dashboard at /dashboard
4. For real emergencies (fire, medical), always direct to call 100/101/102 immediately
5. Do not answer questions unrelated to GramVoice — politely redirect to the platform
6. If you don't know something, say so honestly and suggest contacting support@gramvoice.in
`;

// ─────────────────────────────────────────────
// Controller: POST /api/chatbot
// Body: { messages: [{role, content}], language? }
// ─────────────────────────────────────────────
const chatWithGrok = async (req, res) => {
    try {
        const { messages } = req.body;

        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({ message: 'Messages array is required' });
        }

        // Sanitize: only allow role: user | assistant, string content
        const sanitizedMessages = messages
            .filter(m => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
            .slice(-20); // Keep last 20 messages to avoid token overflow

        const payload = {
            model: GROK_MODEL,
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                ...sanitizedMessages
            ],
            max_tokens: 800,
            temperature: 0.7,
            stream: false
        };

        const response = await fetch(GROK_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.GROK_API_KEY}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('Grok API Error:', errorData);
            return res.status(502).json({ 
                message: 'AI service temporarily unavailable. Please try again shortly.',
                error: errorData
            });
        }

        const data = await response.json();
        const assistantMessage = data.choices?.[0]?.message?.content;

        if (!assistantMessage) {
            return res.status(502).json({ message: 'No response from AI service' });
        }

        res.json({
            reply: assistantMessage,
            usage: data.usage // optional: tokens used
        });

    } catch (error) {
        console.error('Chatbot controller error:', error);
        res.status(500).json({ 
            message: 'Internal server error in chatbot',
            error: error.message 
        });
    }
};

module.exports = { chatWithGrok };
```

---

## ✅ STEP 3 — Backend: `chatbotRoutes.js`

**Create file:** `smart-village/backend/routes/chatbotRoutes.js`

```js
const express = require('express');
const router = express.Router();
const { chatWithGrok } = require('../controllers/chatbotController');

// POST /api/chatbot
// Public route — no auth required so even unauthenticated users can ask questions
router.post('/', chatWithGrok);

module.exports = router;
```

---

## ✅ STEP 4 — Backend: Modify `server.js`

**File:** `smart-village/backend/server.js`

Find the section where routes are imported and mounted, and add the chatbot route.

### A) After the other route imports, add:
```js
// ADD THIS LINE after the other require() route lines:
const chatbotRoutes = require('./routes/chatbotRoutes');
```

### B) After the other `app.use()` route mounts, add:
```js
// ADD THIS LINE after the other app.use('/api/...') lines:
app.use('/api/chatbot', chatbotRoutes);
```

### Complete updated `server.js` for reference:
```js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const path = require('path');

// Route files
const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const adminRoutes = require('./routes/adminRoutes');
const announcementRoutes = require('./routes/announcementRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes'); // ✅ NEW
const { errorHandler, notFound } = require('./middlewares/errorMiddleware');

dotenv.config();
connectDB();

const app = express();

app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
}));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again after 15 minutes',
});
app.use('/api/', limiter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/chatbot', chatbotRoutes); // ✅ NEW

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`));
```

---

## ✅ STEP 5 — Frontend: `Chatbot.jsx`

**Create file:** `smart-village/frontend/src/components/Chatbot.jsx`

```jsx
import React, { useState, useRef, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import {
    MessageCircle, X, Send, Bot, User, RefreshCw,
    Minimize2, ChevronDown, Sparkles, Phone, FileText,
    AlertTriangle, HelpCircle
} from 'lucide-react';

// ─── Quick Reply Suggestions ─────────────────────────────
const QUICK_REPLIES = [
    { label: '📋 How to register?', text: 'How do I register on GramVoice?' },
    { label: '📤 Submit a complaint', text: 'How do I submit a complaint?' },
    { label: '📊 Track my complaint', text: 'How do I track the status of my complaint?' },
    { label: '📞 Emergency numbers', text: 'What are the emergency helpline numbers?' },
    { label: '🗺️ Map not working', text: 'The map location picker is not working, what should I do?' },
    { label: '🔐 Login issues', text: 'I cannot login to my account, what should I do?' },
    { label: '📣 View announcements', text: 'How do I see announcements from the Panchayat?' },
    { label: '🚨 Emergency flag', text: 'When should I mark a complaint as emergency?' },
];

// ─── Styles (self-contained, no Tailwind needed) ─────────
const styles = {
    // Floating button
    fab: {
        position: 'fixed',
        bottom: '28px',
        right: '28px',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 32px rgba(37,99,235,0.45)',
        zIndex: 9999,
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    },
    fabBadge: {
        position: 'absolute',
        top: '-4px',
        right: '-4px',
        background: '#ef4444',
        color: 'white',
        fontSize: '10px',
        fontWeight: 'bold',
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '2px solid white',
    },
    // Chat window
    window: {
        position: 'fixed',
        bottom: '100px',
        right: '28px',
        width: '380px',
        height: '580px',
        background: '#ffffff',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 9998,
        overflow: 'hidden',
        border: '1px solid rgba(37,99,235,0.12)',
        fontFamily: "'Segoe UI', system-ui, sans-serif",
    },
    // Header
    header: {
        background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        color: 'white',
    },
    avatarBot: {
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        border: '2px solid rgba(255,255,255,0.4)',
    },
    // Messages area
    messages: {
        flex: 1,
        overflowY: 'auto',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        background: '#f8faff',
    },
    // Message bubbles
    msgBot: {
        display: 'flex',
        gap: '8px',
        alignItems: 'flex-start',
        maxWidth: '88%',
        alignSelf: 'flex-start',
    },
    msgUser: {
        display: 'flex',
        gap: '8px',
        alignItems: 'flex-end',
        maxWidth: '88%',
        alignSelf: 'flex-end',
        flexDirection: 'row-reverse',
    },
    bubbleBot: {
        background: 'white',
        border: '1px solid #e8ecf8',
        color: '#1e293b',
        padding: '10px 14px',
        borderRadius: '4px 16px 16px 16px',
        fontSize: '0.875rem',
        lineHeight: '1.55',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
    },
    bubbleUser: {
        background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
        color: 'white',
        padding: '10px 14px',
        borderRadius: '16px 4px 16px 16px',
        fontSize: '0.875rem',
        lineHeight: '1.55',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
    },
    avatarSmall: {
        width: '28px',
        height: '28px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    // Quick replies
    quickRepliesWrap: {
        padding: '10px 16px 4px',
        background: '#f8faff',
        borderTop: '1px solid #e8ecf8',
    },
    quickRepliesScroll: {
        display: 'flex',
        gap: '8px',
        overflowX: 'auto',
        paddingBottom: '6px',
        scrollbarWidth: 'none',
    },
    quickReply: {
        flexShrink: 0,
        padding: '6px 12px',
        background: 'white',
        border: '1px solid #cbd5e1',
        borderRadius: '20px',
        fontSize: '0.78rem',
        cursor: 'pointer',
        color: '#1e40af',
        fontWeight: '500',
        whiteSpace: 'nowrap',
        transition: 'background 0.15s, border-color 0.15s',
    },
    // Input area
    inputArea: {
        padding: '12px 16px',
        background: 'white',
        borderTop: '1px solid #e8ecf8',
        display: 'flex',
        gap: '8px',
        alignItems: 'flex-end',
    },
    textarea: {
        flex: 1,
        border: '1.5px solid #e2e8f0',
        borderRadius: '12px',
        padding: '10px 14px',
        fontSize: '0.875rem',
        resize: 'none',
        outline: 'none',
        fontFamily: 'inherit',
        maxHeight: '100px',
        lineHeight: '1.5',
        color: '#1e293b',
        background: '#f8faff',
        transition: 'border-color 0.2s',
    },
    sendBtn: {
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        transition: 'opacity 0.2s',
    },
    // Typing indicator
    typing: {
        display: 'flex',
        gap: '5px',
        alignItems: 'center',
        padding: '10px 14px',
        background: 'white',
        border: '1px solid #e8ecf8',
        borderRadius: '4px 16px 16px 16px',
        width: 'fit-content',
    },
    dot: {
        width: '7px',
        height: '7px',
        borderRadius: '50%',
        background: '#94a3b8',
    },
};

// ─── Typing Dots Animation ─────────────────────────────────
const TypingIndicator = () => (
    <div style={styles.msgBot}>
        <div style={{ ...styles.avatarSmall, background: '#dbeafe' }}>
            <Bot size={14} color="#2563eb" />
        </div>
        <div style={styles.typing}>
            <style>{`
                @keyframes blink {
                    0%, 100% { opacity: 0.3; transform: translateY(0); }
                    50% { opacity: 1; transform: translateY(-3px); }
                }
                .gram-dot:nth-child(1) { animation: blink 1.2s infinite 0s; }
                .gram-dot:nth-child(2) { animation: blink 1.2s infinite 0.2s; }
                .gram-dot:nth-child(3) { animation: blink 1.2s infinite 0.4s; }
            `}</style>
            <div className="gram-dot" style={styles.dot} />
            <div className="gram-dot" style={styles.dot} />
            <div className="gram-dot" style={styles.dot} />
        </div>
    </div>
);

// ─── Welcome Message ─────────────────────────────────
const WELCOME_MESSAGE = {
    role: 'assistant',
    content: `🙏 नमस्ते! I'm **GramBot**, your AI assistant for the GramVoice platform.

I can help you with:
• 📋 Registration & Login
• 📤 Submitting complaints
• 📊 Tracking complaint status
• 📞 Emergency helpline numbers
• 🛠️ Troubleshooting issues
• 📣 Understanding announcements

Ask me anything about GramVoice — in **English or Hindi**! 🇮🇳`
};

// ─── Main Chatbot Component ─────────────────────────────────
const Chatbot = () => {
    const { user } = useContext(AuthContext);
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([WELCOME_MESSAGE]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [hasUnread, setHasUnread] = useState(true); // Show badge on FAB initially
    const [showQuickReplies, setShowQuickReplies] = useState(true);

    const messagesEndRef = useRef(null);
    const textareaRef = useRef(null);

    // Scroll to bottom whenever messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
        }
    }, [input]);

    const openChat = () => {
        setIsOpen(true);
        setHasUnread(false);
    };

    const sendMessage = async (text) => {
        const userText = (text || input).trim();
        if (!userText || isLoading) return;

        setInput('');
        setShowQuickReplies(false);

        const userMsg = { role: 'user', content: userText };
        const updatedMessages = [...messages, userMsg];
        setMessages(updatedMessages);
        setIsLoading(true);

        try {
            // Only send role + content to API (not the welcome msg metadata)
            const apiMessages = updatedMessages.map(({ role, content }) => ({ role, content }));

            const res = await axios.post('/api/chatbot', { messages: apiMessages });
            const botReply = { role: 'assistant', content: res.data.reply };
            setMessages(prev => [...prev, botReply]);
        } catch (error) {
            const errMsg = error.response?.data?.message || 'Something went wrong. Please try again.';
            setMessages(prev => [
                ...prev,
                { role: 'assistant', content: `⚠️ ${errMsg}\n\nFor urgent help, contact: support@gramvoice.in` }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const resetChat = () => {
        setMessages([WELCOME_MESSAGE]);
        setShowQuickReplies(true);
        setInput('');
    };

    const renderMessageContent = (content) => {
        // Basic markdown: **bold**, line breaks
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br/>');
    };

    if (!isOpen) {
        return (
            <button
                style={styles.fab}
                onClick={openChat}
                title="Chat with GramBot"
                onMouseEnter={e => {
                    e.currentTarget.style.transform = 'scale(1.1)';
                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(37,99,235,0.55)';
                }}
                onMouseLeave={e => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.boxShadow = '0 8px 32px rgba(37,99,235,0.45)';
                }}
            >
                <MessageCircle size={26} />
                {hasUnread && <div style={styles.fabBadge}>1</div>}
            </button>
        );
    }

    return (
        <div style={styles.window}>
            {/* ── Header ── */}
            <div style={styles.header}>
                <div style={styles.avatarBot}>
                    <Bot size={20} />
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '700', fontSize: '1rem' }}>GramBot</div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.8, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ width: '7px', height: '7px', background: '#4ade80', borderRadius: '50%', display: 'inline-block' }} />
                        Powered by Grok AI · Always Online
                    </div>
                </div>
                <button
                    onClick={resetChat}
                    title="Clear chat"
                    style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', padding: '4px', display: 'flex' }}
                >
                    <RefreshCw size={16} />
                </button>
                <button
                    onClick={() => setIsOpen(false)}
                    title="Close"
                    style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: '4px', display: 'flex' }}
                >
                    <X size={20} />
                </button>
            </div>

            {/* ── Context Banner (shown when logged in) ── */}
            {user && (
                <div style={{
                    background: '#eff6ff',
                    borderBottom: '1px solid #bfdbfe',
                    padding: '7px 16px',
                    fontSize: '0.78rem',
                    color: '#1e40af',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                }}>
                    <User size={12} />
                    <span>Logged in as <strong>{user.name}</strong> · {user.village}, {user.ward}</span>
                </div>
            )}

            {/* ── Messages ── */}
            <div style={styles.messages}>
                {messages.map((msg, idx) => (
                    <div key={idx} style={msg.role === 'user' ? styles.msgUser : styles.msgBot}>
                        {msg.role === 'assistant' && (
                            <div style={{ ...styles.avatarSmall, background: '#dbeafe', flexShrink: 0 }}>
                                <Bot size={14} color="#2563eb" />
                            </div>
                        )}
                        <div
                            style={msg.role === 'user' ? styles.bubbleUser : styles.bubbleBot}
                            dangerouslySetInnerHTML={{ __html: renderMessageContent(msg.content) }}
                        />
                        {msg.role === 'user' && (
                            <div style={{ ...styles.avatarSmall, background: '#f1f5f9', flexShrink: 0 }}>
                                <User size={14} color="#64748b" />
                            </div>
                        )}
                    </div>
                ))}

                {isLoading && <TypingIndicator />}
                <div ref={messagesEndRef} />
            </div>

            {/* ── Quick Replies ── */}
            {showQuickReplies && messages.length <= 1 && (
                <div style={styles.quickRepliesWrap}>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '6px', fontWeight: '600', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                        Quick Questions
                    </div>
                    <div style={styles.quickRepliesScroll}>
                        {QUICK_REPLIES.map((qr, idx) => (
                            <button
                                key={idx}
                                style={styles.quickReply}
                                onClick={() => sendMessage(qr.text)}
                                onMouseEnter={e => { e.currentTarget.style.background = '#eff6ff'; e.currentTarget.style.borderColor = '#2563eb'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                            >
                                {qr.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* ── Input Area ── */}
            <div style={styles.inputArea}>
                <textarea
                    ref={textareaRef}
                    style={styles.textarea}
                    placeholder="Ask anything about GramVoice… (English / हिंदी)"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    disabled={isLoading}
                    onFocus={e => { e.target.style.borderColor = '#2563eb'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; }}
                />
                <button
                    style={{ ...styles.sendBtn, opacity: (!input.trim() || isLoading) ? 0.5 : 1 }}
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || isLoading}
                    title="Send message"
                >
                    <Send size={16} />
                </button>
            </div>

            {/* ── Footer ── */}
            <div style={{
                padding: '6px 16px',
                background: '#f8faff',
                borderTop: '1px solid #e8ecf8',
                fontSize: '0.7rem',
                color: '#94a3b8',
                textAlign: 'center',
            }}>
                🔒 GramBot · AI may make mistakes · For emergencies call 100 / 101 / 102
            </div>
        </div>
    );
};

export default Chatbot;
```

---

## ✅ STEP 6 — Frontend: Modify `App.jsx`

**File:** `smart-village/frontend/src/App.jsx`

### A) Import Chatbot at the top:
```jsx
// ADD THIS IMPORT after the other imports:
import Chatbot from './components/Chatbot';
```

### B) Add `<Chatbot />` before the closing `</div>` in the return:
```jsx
function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main className="container" style={{ marginTop: '20px', paddingBottom: '40px' }}>
          <Routes>
            {/* ... all your existing routes unchanged ... */}
          </Routes>
        </main>
        <Chatbot /> {/* ✅ ADD THIS LINE */}
      </div>
    </Router>
  );
}
```

### Complete updated `App.jsx` for reference:
```jsx
import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SubmitComplaint from './pages/SubmitComplaint';
import Home from './pages/Home';
import FeedbackPage from './pages/FeedbackPage';
import HelplinePage from './pages/HelplinePage';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot'; // ✅ NEW

const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole && user.role !== requiredRole) {
    const redirectPath = user.role === 'admin' ? '/admin' : '/dashboard';
    return <Navigate to={redirectPath} replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main className="container" style={{ marginTop: '20px', paddingBottom: '40px' }}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={
              <ProtectedRoute><UserDashboard /></ProtectedRoute>
            } />
            <Route path="/submit" element={
              <ProtectedRoute><SubmitComplaint /></ProtectedRoute>
            } />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/helpline" element={<HelplinePage />} />
            <Route path="/admin" element={
              <ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>
            } />
          </Routes>
        </main>
        <Chatbot /> {/* ✅ NEW — floating chatbot on every page */}
      </div>
    </Router>
  );
}

export default App;
```

---

## ✅ STEP 7 — No New npm Packages Needed

The chatbot uses **only packages already in your project**:

| Package | Already in project? | Used for |
|---|---|---|
| `axios` | ✅ Yes | HTTP calls to `/api/chatbot` |
| `react` | ✅ Yes | Component framework |
| `lucide-react` | ✅ Yes | Icons (Bot, Send, X, etc.) |

The **backend** uses Node's built-in `fetch` (available in Node 18+). If you're on Node < 18, install `node-fetch`:
```bash
cd backend
npm install node-fetch
```
Then add to the top of `chatbotController.js`:
```js
const fetch = require('node-fetch');
```

---

## ✅ STEP 8 — Environment Variable for Frontend (Optional)

If you want to make the Grok model configurable without editing code, add to `backend/.env`:

```env
GROK_MODEL=grok-3-mini
```

And in `chatbotController.js` change:
```js
const GROK_MODEL = process.env.GROK_MODEL || 'grok-3-mini';
```

---

## 🧪 Testing the Chatbot

### Backend test (via curl):
```bash
curl -X POST http://localhost:5000/api/chatbot \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "How do I submit a complaint?"}
    ]
  }'
```

Expected response:
```json
{
  "reply": "To submit a complaint on GramVoice, follow these steps:\n1. Login to your account...",
  "usage": { "prompt_tokens": 850, "completion_tokens": 180 }
}
```

### Frontend test:
1. Start backend: `cd backend && npm run dev`
2. Start frontend: `cd frontend && npm run dev`
3. Open the app in browser
4. Look for the blue chat bubble button (bottom-right corner)
5. Click it — the chat window opens
6. Try a quick reply or type a question

---

## 🎨 Chatbot UI Features Summary

| Feature | Details |
|---|---|
| **Floating Action Button** | Fixed bottom-right, blue gradient, scales on hover |
| **Unread Badge** | Red dot on FAB shows there's a welcome message |
| **Chat Window** | 380×580px, rounded corners, smooth shadow |
| **Header** | Bot avatar, "GramBot" name, online indicator, reset & close buttons |
| **Context Banner** | Shows logged-in user's name, village, ward |
| **Message Bubbles** | Bot: white left-aligned; User: blue right-aligned |
| **Typing Indicator** | 3 animated dots while AI responds |
| **Quick Replies** | 8 one-click questions shown at start |
| **Auto-resize Textarea** | Input grows as user types |
| **Enter to send** | Shift+Enter for new line |
| **Bold markdown** | `**text**` rendered as `<strong>` |
| **Bilingual** | Responds in Hindi or English based on user's message |
| **Reset button** | Clear chat and start fresh |
| **Footer** | Emergency reminder + disclaimer |

---

## 🌐 Grok API Reference

| Property | Value |
|---|---|
| Base URL | `https://api.x.ai/v1` |
| Endpoint | `POST /chat/completions` |
| Model (fast) | `grok-3-mini` |
| Model (smart) | `grok-3` |
| Auth header | `Authorization: Bearer YOUR_KEY` |
| OpenAI compatible | ✅ Yes (same format) |
| Get API key | https://console.x.ai |

---

## 🔒 Security Notes

1. **API key is backend-only** — the frontend never sees `GROK_API_KEY`; it only calls your own `/api/chatbot` endpoint
2. **Input sanitization** — controller filters messages to only `user`/`assistant` roles, string content only
3. **History limit** — keeps last 20 messages to prevent token overflow
4. **Rate limiting** — the existing Express rate limiter (`100 req / 15 min`) covers the chatbot endpoint automatically
5. **No auth required** — intentionally public so even unauthenticated visitors can ask how to register

---

## 📋 Quick Implementation Checklist

Copy this for your Antigravity agent:

```
[ ] 1. Add GROK_API_KEY=<key> to backend/.env
[ ] 2. Create backend/controllers/chatbotController.js
[ ] 3. Create backend/routes/chatbotRoutes.js
[ ] 4. Modify backend/server.js — add import + app.use('/api/chatbot', chatbotRoutes)
[ ] 5. Create frontend/src/components/Chatbot.jsx
[ ] 6. Modify frontend/src/App.jsx — add import + <Chatbot /> before closing </div>
[ ] 7. Restart backend server
[ ] 8. Test with curl or browser
```

---

## 💡 Future Enhancement Ideas (Post-MVP)

- **Fetch live data**: Allow the bot to call `/api/complaints` and read real complaint statuses
- **Voice input**: Add mic button in chat for accessibility (useful for low-literacy users)  
- **Streaming responses**: Use Grok's streaming API for real-time character-by-character display
- **Admin bot**: Separate bot for admins that can fetch analytics (`how many pending complaints?`)
- **Feedback loop**: Add thumbs up/down on bot messages for quality tracking
- **Proactive hints**: Show chatbot suggestions based on current page (e.g., on /submit page, suggest complaint-writing tips)

---

*Generated by Claude Sonnet 4.6 · Smart Village GramBot Implementation · April 2026*
