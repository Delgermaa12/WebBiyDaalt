import { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Search, X } from 'lucide-react';

export default function OtherStudentsList({
  currentUser,
  onSelectStudent,
  selectedStudent,
  // onClose,
}) {
  const [suggestedStudents, setSuggestedStudents] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [chatUserIds, setChatUserIds] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestLoading, setSuggestLoading] = useState(true);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setSuggestLoading(true);

        const messagesSnap = await getDocs(collection(db, 'messages'));
        const userIds = new Set();
        messagesSnap.docs.forEach(doc => {
          const data = doc.data();
          if (data.senderId && data.senderId !== currentUser) {
            userIds.add(data.senderId);
          }
        });
        setChatUserIds(userIds);

        // Бүх сурагчдыг авах
        const usersSnap = await getDocs(collection(db, 'users'));
        const allUsers = usersSnap.docs.map(d => ({ id: d.id, ...d.data() }));

        // Чат бичээгүй сурагчдыг авах
        const otherUsers = allUsers.filter(
          s => s.id !== currentUser && !userIds.has(s.id)
        );

        // Эхний 10 сурагчдыг авах
        const suggested = otherUsers.slice(0, 10);
        setSuggestedStudents(suggested);
      } catch (err) {
        console.error('Failed to load initial data:', err);
      } finally {
        setSuggestLoading(false);
      }
    };

    loadInitialData();
  }, [currentUser]);

  // Search хийх
  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }

    try {
      setLoading(true);
      setHasSearched(true);

      const usersSnap = await getDocs(collection(db, 'users'));
      const allUsers = usersSnap.docs.map(d => ({ id: d.id, ...d.data() }));

      const results = allUsers.filter(
        s =>
          s.id !== currentUser &&
          !chatUserIds.has(s.id) &&
          `${s.firstName} ${s.lastName}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
      );

      setSearchResults(results);
    } catch (err) {
      console.error('Failed to search students:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStudentClick = student => {
    onSelectStudent(student);
    // onClose();
  };

  const handleKeyPress = e => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const displayStudents = hasSearched ? searchResults : suggestedStudents;

  return (
    <div className='w-full md:w-80 bg-white border-l border-gray-200 flex flex-col h-[80vh]'>
      <div className='bg-white w-full md:w-96 md:rounded-lg rounded-t-lg flex flex-col h-[90vh] md:h-auto md:max-h-[80vh]'>
        {/* Header */}
        <div className='p-4 border-b border-gray-200 flex justify-between items-center'>
          <h2 className='text-xl font-bold text-gray-900'>
            {hasSearched ? 'Хайлтын үр дүн' : 'Бусад сурагчид'}
          </h2>
          {/* <button
            onClick={onClose}
            className='p-2 hover:bg-gray-100 rounded-full transition'>
            <X size={24} className='text-gray-500' />
          </button> */}
        </div>

        {/* Search Input */}
        <div className='p-4 border-b border-gray-200'>
          <div className='flex gap-2'>
            <div className='relative flex-1'>
              <Search
                className='absolute left-3 top-3 text-gray-400'
                size={18}
              />
              <input
                type='text'
                placeholder='Нэр хайх...'
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                className='w-full pl-10 pr-4 py-2 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading || !searchTerm.trim()}
              className='px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white rounded-full font-medium transition'>
              {loading ? 'Хайж...' : 'Хайх'}
            </button>
          </div>
          {hasSearched && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSearchResults([]);
                setHasSearched(false);
              }}
              className='mt-2 text-sm text-blue-500 hover:text-blue-600'>
              Цэвэрлэх
            </button>
          )}
        </div>

        {/* Results/Suggested List */}
        <div className='flex-1 overflow-y-auto'>
          {suggestLoading && !hasSearched ? (
            <div className='flex items-center justify-center h-full'>
              <p className='text-gray-500'>Ачаалж байна...</p>
            </div>
          ) : displayStudents.length === 0 ? (
            <div className='flex items-center justify-center h-full'>
              <p className='text-gray-500'>
                {hasSearched ? 'Сурагч олдсонгүй' : 'Сурагч байхгүй'}
              </p>
            </div>
          ) : (
            <div>
              {hasSearched && (
                <div className='px-4 py-2 bg-gray-50 text-sm text-gray-600 border-b border-gray-200'>
                  {displayStudents.length} сурагч олдсон
                </div>
              )}
              {displayStudents.map(student => (
                <div
                  key={student.id}
                  onClick={() => handleStudentClick(student)}
                  className={`p-3 border-b border-gray-100 cursor-pointer transition ${
                    selectedStudent?.id === student.id
                      ? 'bg-blue-50'
                      : 'hover:bg-gray-50'
                  }`}>
                  <div className='flex items-center gap-3'>
                    <div className='w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0'>
                      {student.firstName?.charAt(0)}
                      {student.lastName?.charAt(0)}
                    </div>
                    <div className='flex-1 min-w-0'>
                      <p className='font-500 text-gray-900 truncate'>
                        {student.firstName} {student.lastName}
                      </p>
                      <p className='text-xs text-gray-500 truncate'>
                        {student.email}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
