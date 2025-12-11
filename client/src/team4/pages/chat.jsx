import { useState, useEffect } from 'react';
import StudentsList from '../components/chat/StudentsList';
import ChatBox from '../components/chat/ChatBox';
import { authAPI, userAPI } from '../services/usedAPI';
import OtherStudentsList from '../components/chat/OtherStudentsList';

export default function ChatPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [schoolId, setSchoolId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [showOtherStudents, setShowOtherStudents] = useState(false);

  useEffect(() => {
    const initializePage = async () => {
      try {
        setLoading(true);

        const me = await authAPI.getCurrentUser();
        setCurrentUser(me.id);
        // setCurrentUser(568);
        const schools = await userAPI.getUserSchools(me.id);
        const sid = schools.items?.[0]?.id || 2;
        // const sid = 2;
        setSchoolId(sid);

        setError(null);
      } catch (err) {
        console.error('Failed to initialize:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initializePage();
  }, []);

  // StudentsList шинэчлэх
  const handleRefreshStudents = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Чат устгасны дараа selectedStudent null болгох
  const handleChatDeleted = () => {
    setSelectedStudent(null);
  };

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50'>
        <p className='text-gray-500'>Ачаалж байна...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50'>
        <p className='text-red-600'>Алдаа: {error}</p>
      </div>
    );
  }

  return (
    <div className='flex h-[85vh] bg-gray-50'>
      <StudentsList
        currentUser={currentUser}
        schoolId={schoolId}
        onSelectStudent={setSelectedStudent}
        selectedStudent={selectedStudent}
        refreshTrigger={refreshTrigger}
      />
      <ChatBox
        currentUser={currentUser}
        otherUser={selectedStudent}
        onRefreshStudents={handleRefreshStudents}
        onChatDeleted={handleChatDeleted}
      />
      <OtherStudentsList
        currentUser={currentUser}
        onSelectStudent={setSelectedStudent}
        selectedStudent={selectedStudent}
        onClose={() => setShowOtherStudents(false)}
      />
    </div>
  );
}
