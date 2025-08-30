import React, { useState, useRef, useEffect } from 'react';
import './LegalChatbot.css';

const LegalChatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || sending) return;
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login first');
      return;
    }

    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSending(true);
    try {
      const resp = await fetch('http://127.0.0.1:8000/api/chat/legal/', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: text }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.detail || `Error ${resp.status}`);
      
      let botContent = data.answer;
      if (data.disclaimer) {
        botContent += `\n\nDisclaimer: ${data.disclaimer}`;
      }
      
      // Show error information if available
      if (data.error) {
        botContent += `\n\n⚠️ Error: ${data.error}`;
      }
      
      // Show debug information if available
      if (data.debug_info) {
        botContent += `\n\n🔍 Debug: ${JSON.stringify(data.debug_info, null, 2)}`;
      }
      
      const botMsg = { role: 'assistant', content: botContent };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      const botMsg = { role: 'assistant', content: `Sorry, I could not answer right now. ${err.message}` };
      setMessages(prev => [...prev, botMsg]);
    } finally {
      setSending(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="legal-chatbot">
      <div className="chat-window">
        {messages.length === 0 && (
          <div className="placeholder">Ask Indian law questions (e.g., IPC, CrPC, CPC, Contracts Act)...</div>
        )}
        {messages.map((m, idx) => (
          <div key={idx} className={`msg ${m.role}`}>
            <div className="bubble">{m.content}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="input-row">
        <textarea
          placeholder="Type your Indian legal question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          rows={2}
        />
        <button className="send-btn" onClick={sendMessage} disabled={sending || !input.trim()}>
          {sending ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
};

export default LegalChatbot;

