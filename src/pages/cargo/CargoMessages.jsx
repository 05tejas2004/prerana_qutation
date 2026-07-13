const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect, useRef } from 'react';

import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Send, Paperclip, ArrowLeft, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ReactMarkdown from 'react-markdown';

export default function CargoMessages() {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('booking');
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [booking, setBooking] = useState(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => { if (bookingId) loadData(); }, [bookingId, user]);

  useEffect(() => {
    if (!bookingId) return;
    const unsub = db.entities.CargoMessage.subscribe((event) => {
      if (event.data?.booking_id === bookingId) loadData();
    });
    return unsub;
  }, [bookingId]);

  useEffect(() => { scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight); }, [messages]);

  const loadData = async () => {
    try {
      if (bookingId) {
        const b = await db.entities.CargoBooking.get(bookingId);
        setBooking(b);
        const msgs = await db.entities.CargoMessage.filter({ booking_id: bookingId }, 'created_date', 200);
        setMessages(msgs);
      }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!content.trim() || !bookingId) return;
    try {
      await db.entities.CargoMessage.create({
        booking_id: bookingId, sender_id: user.id, sender_name: user.full_name || user.email,
        sender_role: user.role, content: content.trim(), message_type: 'Text',
      });
      setContent('');
      loadData();
    } catch (e) { console.error(e); }
  };

  const handleFile = async (e) => {
    const file = e.target.files[0]; if (!file || !bookingId) return;
    try {
      const { file_url } = await db.integrations.Core.UploadFile({ file });
      await db.entities.CargoMessage.create({
        booking_id: bookingId, sender_id: user.id, sender_name: user.full_name || user.email,
        sender_role: user.role, content: file.name, file_urls: JSON.stringify([{ name: file.name, url: file_url }]),
        message_type: file.type?.startsWith('image/') ? 'Image' : 'Document',
      });
      loadData();
    } catch (e) { console.error(e); }
  };

  if (!bookingId) return (
    <div className="p-6 text-center">
      <MessageCircle size={40} className="mx-auto text-gray-300 mb-3" />
      <p className="text-gray-400">Select a booking to start chatting</p>
    </div>
  );

  if (loading) return <div className="p-6"><div className="animate-pulse text-gray-400">Loading messages...</div></div>;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => window.history.back()}><ArrowLeft size={16} /></Button>
        <div>
          <h1 className="text-xl font-bold text-[#0a3d2e]">Messages</h1>
          {booking && <p className="text-xs text-gray-400">{booking.booking_number} • {booking.pickup_location} → {booking.drop_location}</p>}
        </div>
      </div>

      <div ref={scrollRef} className="bg-white rounded-xl shadow-sm h-[400px] overflow-y-auto p-4 space-y-3">
        {messages.map(m => {
          const isMe = m.sender_id === user.id;
          let files = []; try { files = m.file_urls ? JSON.parse(m.file_urls) : []; } catch(e) {}
          return (
            <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-xl px-4 py-2 ${isMe ? 'bg-[#0a3d2e] text-white' : 'bg-gray-100 text-gray-800'}`}>
                {!isMe && <p className="text-xs font-medium mb-0.5 text-[#0a3d2e]">{m.sender_name}</p>}
                {m.message_type === 'Text' && <p className="text-sm">{m.content}</p>}
                {files.map((f, i) => (
                  <a key={i} href={f.url} target="_blank" className={`text-sm underline ${isMe ? 'text-white' : 'text-blue-600'}`}>{f.name}</a>
                ))}
                <p className={`text-[10px] mt-1 ${isMe ? 'text-white/50' : 'text-gray-400'}`}>{new Date(m.created_date).toLocaleTimeString()}</p>
              </div>
            </div>
          );
        })}
        {messages.length === 0 && <p className="text-center text-gray-400 py-8">No messages yet. Start the conversation!</p>}
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-2">
        <label className="cursor-pointer p-2 rounded-lg hover:bg-gray-100"><Paperclip size={18} className="text-gray-500" /><input type="file" className="hidden" onChange={handleFile} /></label>
        <Input value={content} onChange={e => setContent(e.target.value)} placeholder="Type a message..." className="flex-1" />
        <Button type="submit" size="icon" className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90"><Send size={16} /></Button>
      </form>
    </div>
  );
}