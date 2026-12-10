import React, { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Send, Users, MessageSquare, LogOut } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { ChatMessage, ChatStats } from '../types';

export const ChatRoom: React.FC = () => {
  const { user, logoutUser } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [stats, setStats] = useState<ChatStats>({ totalChats: 0, totalUsers: 0 });
  const [input, setInput] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // 1. Fetch initial chat history and stats
    const fetchInitialData = async () => {
      try {
        const { data } = await API.get('/chats');
        setMessages(data.messages);
        setStats(data.stats);
      } catch (err) {
        console.error('Failed to load chat history:', err);
      }
    };
    fetchInitialData();

    // 2. Initialize Socket.IO connection
    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token: user?.token },
    });
    socketRef.current = socket;

    // Listen for user join events
    socket.on('user_join', (data: { message: string; timestamp: string; stats: ChatStats }) => {
      setStats(data.stats);
      setMessages((prev) => [
        ...prev,
        {
          senderName: 'System',
          content: data.message,
          createdAt: data.timestamp,
          isSystem: true,
        },
      ]);
    });

    // Listen for incoming chat messages
    socket.on('receive_message', (data: { message: ChatMessage; stats: ChatStats }) => {
      setStats(data.stats);
      setMessages((prev) => [...prev, data.message]);
    });

    return () => {
      socket.disconnect();
    };
  }, [user?.token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socketRef.current) return;

    socketRef.current.emit('send_message', { content: input });
    setInput('');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col h-[85vh]">
        {/* Header & Live Stats */}
        <header className="bg-indigo-600 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">Real-Time Team Chat</h1>
            <p className="text-indigo-200 text-xs">
              Logged in as <span className="font-semibold text-white">{user?.username}</span> ({user?.role})
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-indigo-700/70 px-3 py-1.5 rounded-lg text-sm">
              <Users className="w-4 h-4 text-indigo-200" />
              <span>Users: <strong>{stats.totalUsers}</strong></span>
            </div>

            <div className="flex items-center gap-1.5 bg-indigo-700/70 px-3 py-1.5 rounded-lg text-sm">
              <MessageSquare className="w-4 h-4 text-indigo-200" />
              <span>Chats: <strong>{stats.totalChats}</strong></span>
            </div>

            <button
              onClick={logoutUser}
              className="flex items-center gap-1 bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg text-sm font-medium transition"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
          {messages.map((msg, idx) => {
            if (msg.isSystem) {
              return (
                <div key={idx} className="text-center">
                  <span className="inline-block bg-slate-200 text-slate-600 text-xs px-3 py-1 rounded-full">
                    {msg.content}
                  </span>
                </div>
              );
            }

            const isOwnMessage = msg.senderName === user?.username;

            return (
              <div
                key={msg._id || idx}
                className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}
              >
                <span className="text-xs text-slate-500 mb-1 px-1">
                  {isOwnMessage ? 'You' : msg.senderName} •{' '}
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <div
                  className={`max-w-md px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                    isOwnMessage
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Box */}
        <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-200 flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};