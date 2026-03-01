// frontend/src/components/ChatWidget.jsx
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { chatAPI } from '../api/axios';
import {
  HiOutlineChat,
  HiOutlineX,
  HiOutlinePaperAirplane
} from 'react-icons/hi';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { socket, onlineUsers } = useSocket();

  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      fetchAdminUser();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (socket) {
      socket.on('receive_message', (message) => {
        setMessages(prev => [...prev, message]);
      });

      return () => {
        socket.off('receive_message');
      };
    }
  }, [socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchAdminUser = async () => {
    try {
      const res = await chatAPI.getAdminUser();
      setAdminUser(res.data.data);
    } catch (error) {
      console.error('Failed to fetch admin:', error);
    }
  };

  const fetchChatHistory = async () => {
    if (!adminUser) return;
    setLoading(true);
    try {
      const res = await chatAPI.getHistory(adminUser.id);
      setMessages(res.data.data);
    } catch (error) {
      console.error('Failed to fetch chat:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = () => {
    setIsOpen(true);
    if (adminUser) fetchChatHistory();
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !adminUser) return;

    if (socket) {
      socket.emit('send_message', {
        receiverId: adminUser.id,
        message: newMessage.trim()
      });
    }

    // Optimistic update
    setMessages(prev => [...prev, {
      id: Date.now(),
      senderId: user.id,
      receiverId: adminUser.id,
      message: newMessage.trim(),
      timestamp: new Date().toISOString(),
      sender: { id: user.id, name: user.name }
    }]);

    setNewMessage('');
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Don't show for admin or unauthenticated users
  if (!isAuthenticated || isAdmin) return null;

  const isAdminOnline = adminUser && onlineUsers.includes(adminUser.id);

  return (
    <>
      {/* Chat Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleOpen}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-full shadow-2xl shadow-blue-600/30 flex items-center justify-center"
      >
        <HiOutlineChat className="w-6 h-6" />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 h-[500px] bg-[var(--color-surface)] rounded-2xl shadow-2xl border border-white/10 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-gradient-to-r from-blue-600 to-blue-700">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="text-white font-medium">
                      {adminUser?.name?.charAt(0) || 'B'}
                    </span>
                  </div>
                  <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-blue-600 ${
                    isAdminOnline ? 'bg-green-400' : 'bg-gray-400'
                  }`} />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">
                    {adminUser?.name || 'Broker'}
                  </p>
                  <p className="text-blue-200 text-xs">
                    {isAdminOnline ? 'Online' : 'Offline'}
                  </p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white">
                <HiOutlineX className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loading ? (
                <div className="flex justify-center py-10">
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-[var(--color-text-secondary)] text-sm">
                    Start a conversation with the broker!
                  </p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                      msg.senderId === user.id
                        ? 'bg-blue-600 text-white rounded-br-md'
                        : 'bg-white/10 text-[var(--color-text)] rounded-bl-md'
                    }`}>
                      <p>{msg.message}</p>
                      <p className={`text-[10px] mt-1 ${
                        msg.senderId === user.id ? 'text-blue-200' : 'text-[var(--color-text-secondary)]'
                      }`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="p-3 border-t border-white/10">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[var(--color-text)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-blue-500 text-sm"
                />
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <HiOutlinePaperAirplane className="w-5 h-5 rotate-90" />
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatWidget;