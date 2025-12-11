import { useEffect, useState, useCallback } from 'react';
import { db } from '../../firebase';
import {
  collection,
  getDocs,
  collectionGroup,
  query,
  orderBy,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { Search, RefreshCw } from 'lucide-react';
import { syncUsersToFirebase } from '../../services/syncUsersToFirebase';

export default function StudentsList({
  currentUser,
  onSelectStudent,
  selectedStudent,
  schoolId,
  refreshTrigger,
}) {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncLoading, setSyncLoading] = useState(false);
  const [lastMessages, setLastMessages] = useState({});
  const [chatIds, setChatIds] = useState([]);
  const unsubscribersRef = useCallback(() => [], []);

  const getLastMessage = async chatId => {
    try {
      const q = query(
        collection(db, 'chats', chatId, 'messages'),
        orderBy('timestamp', 'desc'),
        limit(1)
      );
      const snap = await getDocs(q);
      if (snap.docs.length > 0) {
        const lastMsg = snap.docs[0].data();
        return {
          timestamp: lastMsg.timestamp,
          text: lastMsg.text || 'Байршил илгээсэн',
          sender: lastMsg.sender,
        };
      }
      return null;
    } catch (err) {
      console.error('Failed to get last message:', err);
      return null;
    }
  };

  const formatTime = timestamp => {
    if (!timestamp) return '';

    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'дөнгөж сая';
    if (diffMins < 60) return `${diffMins}м`;
    if (diffHours < 24) return `${diffHours}ц`;
    if (diffDays < 7) return `${diffDays}ө`;

    return date.toLocaleDateString('mn-MN');
  };

  const setupRealtimeListeners = useCallback((chatIdsArray, currentUserStr) => {
    const unsubscribers = [];

    chatIdsArray.forEach(chatId => {
      const q = query(
        collection(db, 'chats', chatId, 'messages'),
        orderBy('timestamp', 'desc'),
        limit(1)
      );

      const unsubscribe = onSnapshot(
        q,
        snap => {
          if (snap.docs.length > 0) {
            const lastMsg = snap.docs[0].data();
            const [user1, user2] = chatId.split('_');
            const otherUser = user1 === currentUserStr ? user2 : user1;

            setLastMessages(prev => ({
              ...prev,
              [otherUser]: {
                timestamp: lastMsg.timestamp,
                text: lastMsg.text || 'Байршил илгээсэн',
                sender: lastMsg.sender,
              },
            }));
          }
        },
        err => {
          console.error('Real-time listener error:', err);
        }
      );

      unsubscribers.push(unsubscribe);
    });

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, []);

  const loadStudents = useCallback(async () => {
    try {
      setLoading(true);

      const currentUserStr = String(currentUser);
      const chatsSnap = await getDocs(collection(db, 'chats'));

      const userIds = new Set();
      const chatIdsArray = [];
      const lastMsgs = {};

      if (chatsSnap.docs.length === 0) {
        const messagesQuery = query(collectionGroup(db, 'messages'));
        const messagesSnap = await getDocs(messagesQuery);

        const chatIdToUsers = {};
        messagesSnap.docs.forEach(doc => {
          const ref = doc.ref;
          const chatDocId = ref.parent.parent.id;
          const [user1, user2] = chatDocId.split('_');

          chatIdToUsers[chatDocId] = { user1, user2 };

          if (user1 === currentUserStr) {
            userIds.add(user2);
          } else if (user2 === currentUserStr) {
            userIds.add(user1);
          }
        });

        for (const chatId of Object.keys(chatIdToUsers)) {
          chatIdsArray.push(chatId);
          const lastMsg = await getLastMessage(chatId);
          if (lastMsg) {
            const { user1, user2 } = chatIdToUsers[chatId];
            const otherUser = user1 === currentUserStr ? user2 : user1;
            lastMsgs[otherUser] = lastMsg;
          }
        }
      } else {
        for (const doc of chatsSnap.docs) {
          const chatId = doc.id;
          const [user1, user2] = chatId.split('_');

          if (user1 === currentUserStr) {
            userIds.add(user2);
          } else if (user2 === currentUserStr) {
            userIds.add(user1);
          }

          chatIdsArray.push(chatId);
          const lastMsg = await getLastMessage(chatId);
          if (lastMsg) {
            const otherUser = user1 === currentUserStr ? user2 : user1;
            lastMsgs[otherUser] = lastMsg;
          }
        }
      }

      const usersSnap = await getDocs(collection(db, 'users'));
      const allUsers = usersSnap.docs.map(d => ({ id: d.id, ...d.data() }));

      const chatUsers = allUsers.filter(s => userIds.has(String(s.id)));

      chatUsers.sort((a, b) => {
        const timeA = lastMsgs[String(a.id)]?.timestamp || 0;
        const timeB = lastMsgs[String(b.id)]?.timestamp || 0;
        return timeB - timeA;
      });

      setStudents(chatUsers);
      setLastMessages(lastMsgs);
      setChatIds(chatIdsArray);

      // Real-time listeners нэмэх
      const cleanup = setupRealtimeListeners(chatIdsArray, currentUserStr);
      return cleanup;
    } catch (err) {
      console.error('Failed to load students:', err);
    } finally {
      setLoading(false);
    }
  }, [currentUser, setupRealtimeListeners]);

  // Анхны ачаалга
  useEffect(() => {
    let cleanup;
    const loadAsync = async () => {
      cleanup = await loadStudents();
    };
    loadAsync();

    return () => {
      if (cleanup) cleanup();
    };
  }, [currentUser, loadStudents]);

  // ChatBox дээр мессеж илгээсний дараа StudentsList шинэчлэгдэх
  useEffect(() => {
    if (refreshTrigger) {
      const reloadAsync = async () => {
        let cleanup;
        cleanup = await loadStudents();
        if (cleanup) {
          // Цэвэрлэхэд copy хийх шаардлагатай
          const cleanupFn = cleanup;
          return cleanupFn;
        }
      };
      reloadAsync();
    }
  }, [refreshTrigger, loadStudents]);

  // Цагийг auto шинэчлэх (1 минут тутам)
  useEffect(() => {
    const interval = setInterval(() => {
      setLastMessages(prev => ({ ...prev }));
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleSync = async () => {
    try {
      setSyncLoading(true);
      await syncUsersToFirebase(schoolId);
      await loadStudents();
    } catch (e) {
      console.error('Sync error:', e);
    } finally {
      setSyncLoading(false);
    }
  };

  const filteredStudents = students.filter(s =>
    `${s.firstName} ${s.lastName}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className='w-full md:w-80 bg-white border-r border-gray-200 flex flex-col h-[80vh]'>
      {/* Header */}
      <div className='p-4 border-b border-gray-200 flex justify-between items-center'>
        <h2 className='text-2xl font-bold text-gray-900'>Chats</h2>
        <button
          onClick={handleSync}
          disabled={syncLoading}
          className='p-2 rounded-full bg-blue-100 hover:bg-blue-200 transition'>
          <RefreshCw
            className={
              syncLoading ? 'animate-spin text-blue-700' : 'text-blue-700'
            }
            size={20}
          />
        </button>
      </div>

      {/* Search */}
      <div className='px-4 pb-4 mt-4'>
        <div className='relative'>
          <Search className='absolute left-3 top-3 text-gray-400' size={18} />
          <input
            type='text'
            placeholder='Хайх...'
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className='w-full pl-10 pr-4 py-2 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500'
          />
        </div>
      </div>

      {/* Students List */}
      <div className='flex-1 overflow-y-auto'>
        {loading ? (
          <div className='flex items-center justify-center h-full'>
            <p className='text-gray-500'>Ачаалж байна...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className='flex items-center justify-center h-full'>
            <p className='text-gray-500'>Сурагч олдсонгүй</p>
          </div>
        ) : (
          filteredStudents.map(student => {
            const lastMsg = lastMessages[String(student.id)];
            return (
              <div
                key={student.id}
                onClick={() => onSelectStudent(student)}
                className={`p-3 border-b border-gray-100 cursor-pointer transition group ${
                  selectedStudent?.id === student.id
                    ? 'bg-blue-50 border-l-4 border-l-blue-500'
                    : 'hover:bg-gray-50'
                }`}>
                <div className='flex items-center gap-3'>
                  <div className='w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0'>
                    {student.firstName?.charAt(0)}
                    {student.lastName?.charAt(0)}
                  </div>
                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center justify-between'>
                      <p className='font-500 text-gray-900 truncate'>
                        {student.firstName} {student.lastName}
                      </p>
                      {lastMsg && (
                        <span className='text-xs text-gray-500 ml-2 flex-shrink-0 group-hover:hidden'>
                          {formatTime(lastMsg.timestamp)}
                        </span>
                      )}
                    </div>
                    <p className='text-xs text-gray-500 truncate'>
                      {lastMsg ? lastMsg.text : student.email}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
