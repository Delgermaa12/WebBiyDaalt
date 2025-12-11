import { useEffect, useState, useRef } from 'react';
import { db, storage } from '../../firebase';
import bgImage from './bg.png';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  updateDoc,
  deleteDoc,
  getDocs,
} from 'firebase/firestore';
import {
  Send,
  Smile,
  MapPin,
  Trash,
  Edit2,
  X,
  Check,
  XIcon,
  EllipsisVertical,
} from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';

export default function ChatBox({
  currentUser,
  otherUser,
  onRefreshStudents,
  onChatDeleted,
}) {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const emojiPickerRef = useRef(null);
  const [openMenu, setOpenMenu] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [hoveredMsgId, setHoveredMsgId] = useState(null);
  const editInputRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const [deleteMenuId, setDeleteMenuId] = useState(null);
  const deleteMenuRef = useRef(null);
  const editContainerRef = useRef(null);

  const chatId = otherUser
    ? currentUser < otherUser.id
      ? `${currentUser}_${otherUser.id}`
      : `${otherUser.id}_${currentUser}`
    : null;

  // Load messages
  useEffect(() => {
    if (!chatId) return;
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('timestamp', 'asc')
    );
    const unsubscribe = onSnapshot(q, snap => {
      setMsgs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, [chatId]);

  // Emoji picker close on outside click
  useEffect(() => {
    const handleClickOutside = event => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target)
      ) {
        const emojiButton = document.querySelector('[data-emoji-btn]');
        if (!emojiButton || !emojiButton.contains(event.target)) {
          setShowEmoji(false);
        }
      }
    };
    if (showEmoji) {
      document.addEventListener('mousedown', handleClickOutside);
      return () =>
        document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showEmoji]);

  // Edit mode close on outside click
  useEffect(() => {
    const handleClickOutside = event => {
      if (
        editContainerRef.current &&
        !editContainerRef.current.contains(event.target) &&
        messagesContainerRef.current &&
        messagesContainerRef.current.contains(event.target)
      ) {
        setEditingId(null);
        setEditText('');
      }
    };
    if (editingId) {
      document.addEventListener('mousedown', handleClickOutside);
      return () =>
        document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [editingId]);

  // Cancel edit when clicking on main textarea
  useEffect(() => {
    const handleTextareaClick = () => {
      if (editingId) {
        setEditingId(null);
        setEditText('');
      }
    };

    if (editingId) {
      const textarea = document.querySelector(
        'textarea[placeholder="Мессеж бич..."]'
      );
      if (textarea) {
        textarea.addEventListener('click', handleTextareaClick);
        return () => textarea.removeEventListener('click', handleTextareaClick);
      }
    }
  }, [editingId]);

  // Delete menu close on outside click
  useEffect(() => {
    const handleClickOutside = event => {
      if (
        deleteMenuRef.current &&
        !deleteMenuRef.current.contains(event.target)
      ) {
        setDeleteMenuId(null);
      }
    };
    if (deleteMenuId) {
      document.addEventListener('mousedown', handleClickOutside);
      return () =>
        document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [deleteMenuId]);

  if (!otherUser) {
    return (
      <div className='flex min-w-[500px] bg-gray-50 flex items-center justify-center'>
        <p className='text-gray-400 text-lg'>Сурагч сонгоно уу</p>
      </div>
    );
  }

  // Timestamp-г форматлах
  const formatTime = timestamp => {
    if (!timestamp) return '';

    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');

    return `${hours}:${minutes} ${month}/${day}`;
  };

  // Send text message
  const sendMessage = async () => {
    if (!text.trim()) return;
    try {
      setSending(true);
      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        sender: currentUser,
        type: 'text',
        text: text.trim(),
        timestamp: serverTimestamp(),
      });
      setText('');
      // StudentsList refresh
      if (onRefreshStudents) onRefreshStudents();
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Send location with custom modal
  const handleLocationClick = () => {
    setShowLocationModal(true);
  };

  const confirmSendLocation = () => {
    if (!navigator.geolocation) {
      alert('Байршил авах боломжгүй.');
      setShowLocationModal(false);
      return;
    }

    setShowLocationModal(false);

    navigator.geolocation.getCurrentPosition(
      async position => {
        const { latitude, longitude } = position.coords;
        await addDoc(collection(db, 'chats', chatId, 'messages'), {
          sender: currentUser,
          type: 'location',
          lat: latitude,
          lng: longitude,
          timestamp: serverTimestamp(),
        });
        // StudentsList refresh
        if (onRefreshStudents) onRefreshStudents();
      },
      err => {
        if (err.code === 1) alert('Та байршилын эрхийг хориглосон байна.');
        if (err.code === 2) alert('Байршил тодорхойлох боломжгүй байна.');
        if (err.code === 3) alert('Байршил авах хугацаа дууслаа.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Edit & Delete
  const startEdit = msg => {
    setEditingId(msg.id);
    setEditText(msg.text);
  };

  const saveEdit = async () => {
    if (!editText.trim()) return;
    try {
      const docRef = doc(db, 'chats', chatId, 'messages', editingId);
      await updateDoc(docRef, { text: editText });
      setEditingId(null);
      setEditText('');
      // StudentsList refresh
      if (onRefreshStudents) onRefreshStudents();
    } catch (err) {
      console.error('Failed to edit message:', err);
    }
  };

  const deleteAllChats = async () => {
    try {
      // Эхлээд бүх мессежүүдийг устгах
      const messagesRef = collection(db, 'chats', chatId, 'messages');
      const messagesSnap = await getDocs(messagesRef);

      if (messagesSnap.docs.length > 0) {
        const deletions = messagesSnap.docs.map(m => deleteDoc(m.ref));
        await Promise.all(deletions);
      }

      // Дараа нь parent chat doc-ийг устгах
      const chatRef = doc(db, 'chats', chatId);
      await deleteDoc(chatRef);

      setOpenMenu(null);

      // Чат устгасны дараа selectedStudent null болгох
      if (onChatDeleted) onChatDeleted();

      console.log('Chat + messages deleted!');
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const deleteMessageForEveryone = async id => {
    try {
      const docRef = doc(db, 'chats', chatId, 'messages', id);
      await deleteDoc(docRef);
      setDeleteMenuId(null);
      // StudentsList refresh
      if (onRefreshStudents) onRefreshStudents();
    } catch (err) {
      console.error('Failed to delete message:', err);
    }
  };

  const deleteMessageForMe = async id => {
    try {
      const docRef = doc(db, 'chats', chatId, 'messages', id);
      await updateDoc(docRef, { deletedFor: [currentUser] });
      setDeleteMenuId(null);
    } catch (err) {
      console.error('Failed to delete message:', err);
    }
  };

  const onEmojiClick = emojiObject => {
    if (editingId) {
      setEditText(prev => prev + emojiObject.emoji);
    } else {
      setText(prev => prev + emojiObject.emoji);
    }
  };

  return (
    <div className='flex-1 flex flex-col bg-white h-[80vh]'>
      {/* HEADER */}
      <div className='flex justify-between p-4 border-b border-gray-200 bg-white'>
        <div className='flex items-center gap-3'>
          <div className='w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm'>
            {otherUser.firstName?.charAt(0)}
            {otherUser.lastName?.charAt(0)}
          </div>
          <div>
            <p className='font-600 text-gray-900'>
              {otherUser.firstName} {otherUser.lastName}
            </p>
          </div>
        </div>

        <div className='relative flex items-center'>
          {openMenu && (
            <div className='absolute right-6 mt-20 p-2 bg-white border shadow rounded text-red-500 min-w-[200px]'>
              <button
                onClick={() => setOpenMenu(null)}
                className='absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition'>
                <X size={16} />
              </button>

              <button
                onClick={() => deleteAllChats()}
                className='block w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 text-sm font-medium border-b border-gray-200'>
                Delete chat
              </button>
            </div>
          )}
          <button onClick={() => setOpenMenu(!openMenu)}>
            <EllipsisVertical />
          </button>
        </div>
      </div>

      {/* MESSAGES */}
      <div
        ref={messagesContainerRef}
        className='flex-1 overflow-y-auto p-4 space-y-3 bg-white bg-cover bg-center'
        style={{ backgroundImage: `url(${bgImage})` }}>
        {msgs.length === 0 ? (
          <div className='flex items-center justify-center h-full'>
            <p className='text-gray-400'>Яриа байхгүй байна</p>
          </div>
        ) : (
          msgs.map(m => {
            const isDeletedForMe = m.deletedFor?.includes(currentUser);
            if (isDeletedForMe) return null;

            return (
              <div
                key={m.id}
                onMouseEnter={() => setHoveredMsgId(m.id)}
                onMouseLeave={() => {
                  setHoveredMsgId(null);
                  setDeleteMenuId(null);
                }}
                className={`flex ${
                  m.sender === currentUser ? 'justify-end' : 'justify-start'
                }`}>
                <div
                  className={`flex items-end gap-2 ${
                    m.sender === currentUser ? 'flex-row-reverse' : ''
                  }`}>
                  <div className='flex flex-col gap-1'>
                    {/* Message bubble */}
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl 
                          ${
                            m.sender === currentUser
                              ? 'bg-blue-500 text-white rounded-br-none'
                              : 'bg-gray-200 text-gray-900 rounded-bl-none'
                          }`}
                      ref={editingId === m.id ? editContainerRef : null}>
                      {m.type === 'text' && editingId === m.id ? (
                        <div className='flex gap-2'>
                          <input
                            autoFocus
                            value={editText}
                            onChange={e => setEditText(e.target.value)}
                            onKeyPress={e => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                saveEdit();
                              }
                            }}
                            className='flex-1 p-1 rounded border text-black'
                            onClick={e => e.stopPropagation()}
                          />
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              e.preventDefault();
                              saveEdit();
                            }}
                            onMouseDown={e => e.preventDefault()}
                            className='hover:opacity-80 transition'>
                            <Check className='text-green-500' size={18} />
                          </button>
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              e.preventDefault();
                              setEditingId(null);
                              setEditText('');
                            }}
                            onMouseDown={e => e.preventDefault()}
                            className='hover:opacity-80 transition'>
                            <XIcon className='text-red-500' size={18} />
                          </button>
                        </div>
                      ) : (
                        <>
                          {m.type === 'text' && (
                            <p className='break-words'>{m.text}</p>
                          )}

                          {m.type === 'location' && (
                            <div className='flex flex-col gap-2'>
                              <div className='flex items-center gap-2'>
                                <div>
                                  <p className='font-semibold text-sm'>
                                    Байршил илгээсэн
                                  </p>
                                  <p className='text-xs opacity-90'>
                                    {m.lat.toFixed(4)}, {m.lng.toFixed(4)}
                                  </p>
                                </div>
                              </div>
                              <a
                                href={`https://www.google.com/maps?q=${m.lat},${m.lng}`}
                                target='_blank'
                                rel='noopener noreferrer'
                                className='inline-flex items-center justify-center gap-2 bg-opacity-20 bg-white px-3 py-1 rounded-lg hover:bg-opacity-30 transition text-sm font-medium'>
                                🗺️ Google Maps-т нээх
                              </a>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Time, Edit, Delete in single line */}
                  {hoveredMsgId === m.id && (
                    <div className='flex items-center gap-2'>
                      <span className='text-xs text-gray-400'>
                        {formatTime(m.timestamp)}
                      </span>

                      {m.sender === currentUser && (
                        <div className='flex gap-2'>
                          {m.type === 'text' && (
                            <button
                              onClick={() => startEdit(m)}
                              className='p-1 text-yellow-600 hover:bg-yellow-100 rounded transition'>
                              <Edit2 size={16} />
                            </button>
                          )}

                          <div className='relative'>
                            <button
                              onClick={() =>
                                setDeleteMenuId(
                                  deleteMenuId === m.id ? null : m.id
                                )
                              }
                              className='p-1 text-red-600 hover:bg-red-100 rounded transition'>
                              <Trash size={16} />
                            </button>
                            {deleteMenuId === m.id && (
                              <div
                                ref={deleteMenuRef}
                                className='absolute right-0 bottom-8 bg-white border border-gray-300 rounded-lg shadow-lg z-50 min-w-48'>
                                <button
                                  onClick={() => setDeleteMenuId(null)}
                                  className='absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition'>
                                  <X size={16} />
                                </button>

                                <button
                                  onClick={() => deleteMessageForEveryone(m.id)}
                                  className='block w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 text-sm font-medium border-b border-gray-200'>
                                  Unsend for everyone
                                </button>

                                <button
                                  onClick={() => deleteMessageForMe(m.id)}
                                  className='block w-full text-left px-4 py-2 hover:bg-gray-100 text-gray-700 text-sm'>
                                  Unsend for you
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* LOCATION CONFIRMATION MODAL */}
      {showLocationModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full mx-4'>
            <div className='flex items-center justify-between mb-4'>
              <h3 className='text-lg font-bold text-gray-900'>
                Байршил илгээх
              </h3>
              <button
                onClick={() => setShowLocationModal(false)}
                className='text-gray-500 hover:text-gray-700 transition'>
                <X size={24} />
              </button>
            </div>
            <p className='text-gray-600 mb-6'>
              Та байршилаа илгээхийг хүсэж байна уу?
            </p>
            <div className='flex gap-3 justify-end'>
              <button
                onClick={() => setShowLocationModal(false)}
                className='px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition'>
                Цуцлах
              </button>
              <button
                onClick={confirmSendLocation}
                className='px-4 py-2 rounded-lg bg-blue-500 text-white font-medium hover:bg-blue-600 transition'>
                Илгээх
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EMOJI PICKER */}
      {showEmoji && (
        <div ref={emojiPickerRef} className='absolute bottom-24 left-10 z-20'>
          <EmojiPicker onEmojiClick={onEmojiClick} theme='light' />
        </div>
      )}

      {/* INPUT AREA */}
      <div className='p-4 border-t border-gray-200 bg-white relative'>
        <div className='flex gap-2 items-end'>
          <button
            data-emoji-btn
            onClick={() => setShowEmoji(!showEmoji)}
            className='p-2 rounded-full hover:bg-gray-100'>
            <Smile size={24} className='text-gray-600' />
          </button>

          <button
            onClick={handleLocationClick}
            className='p-2 rounded-full hover:bg-gray-100'>
            <MapPin size={24} className='text-red-500' />
          </button>

          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder='Мессеж бич...'
            rows='2'
            className='flex-1 p-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none'
          />

          <button
            onClick={sendMessage}
            disabled={sending || !text.trim()}
            className='p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:opacity-50 transition flex items-center justify-center'>
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
