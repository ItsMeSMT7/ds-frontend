// frontend/src/pages/admin/AdminChat.jsx
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { chatAPI } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import BackButton from '../../components/BackButton';
import { HiOutlinePaperAirplane, HiOutlineChat } from 'react-icons/hi';

const AdminChat = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('receive_message', (message) => {
        if (
          selectedUser &&
          (message.senderId === selectedUser.id ||
            message.receiverId === selectedUser.id)
        ) {
          setMessages((prev) => [...prev, message]);
        }
        fetchConversations();
      });
      return () => socket.off('receive_message');
    }
  }, [socket, selectedUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const res = await chatAPI.getConversations();
      setConversations(res.data.data);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectConversation = async (conv) => {
    setSelectedUser(conv.user);
    try {
      const res = await chatAPI.getHistory(conv.user.id);
      setMessages(res.data.data);
      if (socket) {
        socket.emit('mark_read', { senderId: conv.user.id });
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    if (socket) {
      socket.emit('send_message', {
        receiverId: selectedUser.id,
        message: newMessage.trim()
      });
    }

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        senderId: user.id,
        receiverId: selectedUser.id,
        message: newMessage.trim(),
        timestamp: new Date().toISOString(),
        sender: { id: user.id, name: user.name }
      }
    ]);

    setNewMessage('');
  };

  return (
    <div className="page-transition max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <BackButton to="/admin" label="Back to Dashboard" />

      <h1 className="text-3xl font-bold text-[var(--color-text)] mb-2">Chat Messages</h1>
      <p className="text-[var(--color-text-secondary)] mb-6">
        Respond to customer inquiries
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
        {/* Conversations List */}
        <div className="bg-[var(--color-surface)] rounded-2xl border border-white/10 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-white/10 bg-white/5">
            <h3 className="font-semibold text-[var(--color-text)]">
              Conversations ({conversations.length})
            </h3>
          </div>
          <div className="overflow-y-auto flex-1">
            {loading ? (
              <div className="flex justify-center py-10">
                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="text-center py-10 px-4">
                <HiOutlineChat className="w-10 h-10 text-[var(--color-text-secondary)] mx-auto mb-2" />
                <p className="text-sm text-[var(--color-text-secondary)]">
                  No conversations yet
                </p>
              </div>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv.user.id}
                  onClick={() => selectConversation(conv)}
                  className={`w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors border-b border-white/5 text-left ${
                    selectedUser?.id === conv.user.id
                      ? 'bg-blue-500/10 border-l-2 border-l-blue-500'
                      : ''
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {conv.user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[var(--color-surface)] ${
                        onlineUsers.includes(conv.user.id)
                          ? 'bg-green-400'
                          : 'bg-gray-400'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-[var(--color-text)] truncate">
                      {conv.user.name}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)] truncate">
                      {conv.lastMessage}
                    </p>
                  </div>
                  {conv.unreadCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center flex-shrink-0">
                      {conv.unreadCount}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="md:col-span-2 bg-[var(--color-surface)] rounded-2xl border border-white/10 flex flex-col overflow-hidden">
          {selectedUser ? (
            <>
              <div className="p-4 border-b border-white/10 flex items-center gap-3 bg-white/5">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                    <span className="text-white font-medium">
                      {selectedUser.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[var(--color-surface)] ${
                      onlineUsers.includes(selectedUser.id)
                        ? 'bg-green-400'
                        : 'bg-gray-400'
                    }`}
                  />
                </div>
                <div>
                  <p className="font-semibold text-[var(--color-text)]">
                    {selectedUser.name}
                  </p>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    {onlineUsers.includes(selectedUser.id) ? '🟢 Online' : '⚫ Offline'}
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${
                        msg.senderId === user.id
                          ? 'bg-blue-600 text-white rounded-br-md'
                          : 'bg-white/10 text-[var(--color-text)] rounded-bl-md'
                      }`}
                    >
                      <p>{msg.message}</p>
                      <p
                        className={`text-[10px] mt-1 ${
                          msg.senderId === user.id
                            ? 'text-blue-200'
                            : 'text-[var(--color-text-secondary)]'
                        }`}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={sendMessage} className="p-4 border-t border-white/10">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--color-bg)] border border-white/10 text-[var(--color-text)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:border-blue-500"
                  />
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    <HiOutlinePaperAirplane className="w-5 h-5 rotate-90" />
                  </motion.button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <HiOutlineChat className="w-16 h-16 text-[var(--color-text-secondary)] mx-auto mb-3" />
                <p className="text-lg font-medium text-[var(--color-text)] mb-1">
                  Select a conversation
                </p>
                <p className="text-sm text-[var(--color-text-secondary)]">
                  Choose a user from the list to start chatting
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminChat;