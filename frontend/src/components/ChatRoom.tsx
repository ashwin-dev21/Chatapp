import React, { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Send, Users, MessageSquare, LogOut, Sparkles } from 'lucide-react';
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

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token: user?.token },
    });
    socketRef.current = socket;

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

    socket.on('user_leave', (data: { message: string; timestamp: string; stats?: ChatStats }) => {
      if (data.stats) {
        setStats(data.stats);
      }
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[88vh] border border-slate-200/80">
        {/* Top Navigation / Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900">Real-Time Team Chat</h1>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              </div>
              <p className="text-slate-500 text-xs">
                Signed in as <span className="font-semibold text-slate-700">{user?.username}</span>{' '}
                <span className="uppercase text-[10px] tracking-wider bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                  {user?.role}
                </span>
              </p>
            </div>
          </div>

          {/* Live Counters & Logout */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1.5 rounded-xl text-xs font-medium">
              <Users className="w-4 h-4 text-indigo-600" />
              <span>Total Users:</span>
              <strong className="text-sm font-bold">{stats.totalUsers}</strong>
            </div>

            <div className="flex items-center gap-1.5 bg-violet-50 text-violet-700 border border-violet-100 px-3 py-1.5 rounded-xl text-xs font-medium">
              <MessageSquare className="w-4 h-4 text-violet-600" />
              <span>Total Chats:</span>
              <strong className="text-sm font-bold">{stats.totalChats}</strong>
            </div>

            <button
              onClick={logoutUser}
              className="flex items-center gap-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50 border border-slate-200 hover:border-red-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>

        {/* Chat Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/70">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm">
              <MessageSquare className="w-10 h-10 mb-2 opacity-40" />
              <p>No messages yet. Say hello to start the conversation!</p>
            </div>
          )}

          {messages.map((msg, idx) => {
            if (msg.isSystem) {
              return (
                <div key={idx} className="flex justify-center my-2">
                  <span className="bg-slate-200/80 text-slate-600 text-xs font-medium px-3.5 py-1 rounded-full">
                    {msg.content}
                  </span>
                </div>
              );
            }

            const isOwnMessage = msg.senderName === user?.username;
            const initial = msg.senderName?.charAt(0).toUpperCase() || '?';

            return (
              <div
                key={msg._id || idx}
                className={`flex items-end gap-2.5 ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    isOwnMessage
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-300 text-slate-700'
                  }`}
                >
                  {initial}
                </div>

                {/* Bubble */}
                <div className={`flex flex-col max-w-md ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                  <span className="text-[11px] text-slate-400 mb-1 px-1">
                    {isOwnMessage ? 'You' : msg.senderName} •{' '}
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <div
                    className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                      isOwnMessage
                        ? 'bg-indigo-600 text-white rounded-br-sm'
                        : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Bar */}
        <form
          onSubmit={handleSendMessage}
          className="p-4 bg-white border-t border-slate-200 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write a message..."
            className="flex-1 px-4 py-3 bg-slate-100 border border-transparent focus:bg-white focus:border-indigo-500 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-5 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2 shadow-sm transition"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};