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