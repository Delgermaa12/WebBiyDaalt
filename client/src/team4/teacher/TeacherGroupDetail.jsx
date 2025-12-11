import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  courseAPI, 
  groupAPI,
  favoriteAPI 

} from '../services/usedAPI.js';
import { generateAvatar } from './utils';

const GroupDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [group, setGroup] = useState(null);
  const [course, setCourse] = useState(null);
  const [members, setMembers] = useState([]);
  const [availableStudents, setAvailableStudents] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [memberToAdd, setMemberToAdd] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);
  useEffect(() => {
    loadGroupData();
  }, [id]);
const filteredStudents = availableStudents.filter((s) =>
  s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  s.code.toLowerCase().includes(searchTerm.toLowerCase())
);
const toggleStudent = (id) => {
  setSelectedStudents((prev) =>
    prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
  );
};
const handleAddMany = async () => {
  if (selectedStudents.length === 0) return;

  await groupAPI.addUsersToGroup(course.id,id, selectedStudents,50); // олон нэмэх
  setSelectedStudents([]);
  setSearchTerm("");
  // refetch();
};

  const handleRemoveMember = async (studentId) => {
    if (!confirm('Та энэ гишүүнийг хасахдаа итгэлтэй байна уу?')) return;
    await groupAPI.deleteUserToGroup(course.id, studentId, 50);

  };

  const loadGroupData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get group details
      const groupData = await groupAPI.getGroupById(id);
      
      // Get course details
      const courseData = await courseAPI.getCourseById(groupData.course_id);
      
      // Get course users to find members and available students
      const usersData = await courseAPI.getCourseUsersAll(groupData.course_id).catch(() => ({ items: [] }));
      console.log('Course Users:', usersData);
      console.log("my group id", id);
      const groupMembers = usersData.items
        .filter(u => u.group_id == id && u.role_id === 50)
        .map(u => ({
          id: u.user_id,
          name: u.user.first_name || 'Student',
          code: u.user.username || 'N/A',
          email: u.user.email,
          group_id: u.group_id,
          avatarColor: '#' + Math.floor(Math.random()*16777215).toString(16)
        }));

       const allStudents = usersData.items
  .filter(u => u.role_id === 50)
  .map(u => ({
    id: u.user_id,
    name: u.user.first_name || 'Student',
    code: u.user.username || 'N/A',
    email: u.user.email,
    avatarColor: '#' + Math.floor(Math.random()*16777215).toString(16)
  }));

      // Get teachers
      const teachers = (usersData.items || [])
        .filter(u => u.role_id === 3 || u.role_id === 20);
      const teacherName = teachers.length > 0 ? teachers[0].name : 'Багш';

      const available = allStudents.filter(s => !groupMembers.find(m => m.id === s.id));

      // Check if favorited
      const isFav = favoriteAPI.isFavorite('group', id);

      setGroup({
        id: groupData.id,
        name: groupData.name || 'Group',
        courseId: groupData.course_id,
        colour: courseData.colour || '#60A5FA',
        members: groupMembers.map(m => m.id),
        labs: [], // Mock data
        assignments: [], // Mock data
        grades: {}, // Initialize empty grades
        favourites: isFav,
        priority: groupData.priority
      });

      setCourse({
        id: courseData.id,
        title: courseData.name || 'Хичээл',
        teacher: teacherName,
        colour: courseData.colour || '#60A5FA'
      });

      setMembers(groupMembers);
      setAvailableStudents(available);

    } catch (err) {
      console.error('Error loading group data:', err);
      setError(err.message || 'Багийн дата ачааллахад алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavourite = async () => {
    try {
      const result = await favoriteAPI.toggleFavorite('group', id);
      setGroup(prev => ({ ...prev, favourites: result.added }));
    } catch (err) {
      console.error('Error toggling favourite:', err);
    }
  };

  const handleUpdateGroupName = async () => {
    const newName = prompt('Багийн нэрийг засах', group.name);
    if (!newName || newName === group.name) return;

    try {
      await groupAPI.updateGroup(id, { name: newName });
      setGroup(prev => ({ ...prev, name: newName }));
      alert('Багийн нэр амжилттай засагдлаа');
    } catch (err) {
      console.error('Error updating group name:', err);
      alert('Багийн нэр засахад алдаа гарлаа: ' + err.message);
    }
  };


  const handleUpdateGrade = (studentId, grade) => {
    setGroup(prev => ({
      ...prev,
      grades: { ...prev.grades, [studentId]: grade }
    }));
  };

  // Loading state
  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex justify-center items-center">
        <div className="text-center text-slate-500">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg">Уншиж байна...</p>
        </div>
      </main>
    );
  }

  // Error state
  if (error || !group || !course) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex flex-col justify-center items-center">
        <div className="text-center text-red-500">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p className="text-xl mb-2">Баг олдсонгүй</p>
          <p className="text-slate-500 mb-6">{error || 'Энэ баг олдсонгүй байна'}</p>
          <button
            onClick={() => navigate('/team4/teacher/groups')}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
          >
            Буцах
          </button>
        </div>
      </main>
    );
  }

  // Calculate average grade
  const grades = Object.values(group.grades);
  const avgGrade = grades.length ? Math.round(grades.reduce((a, b) => a + b, 0) / grades.length) : 0;

  return (
    <main className="max-w-7xl mx-auto px-4 py-6 min-h-[calc(100vh-200px)]">
      {/* Group Header */}
      <div 
        className="flex justify-between items-start bg-white rounded-xl p-6 shadow-sm mb-6 relative"
        style={{ backgroundColor: `${group.colour}08` }}
      >
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <div 
              className="inline-block px-4 py-2 rounded-lg text-white font-semibold text-lg"
              style={{ backgroundColor: group.colour }}
            >
              {group.name}
            </div>
            <button
              onClick={handleUpdateGroupName}
              className="p-2 rounded-lg hover:bg-white/50 transition-colors"
              title="Нэр засах"
            >
              <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M12 20h9" />
                <path d="M16.5 3.5l4 4L7 21H3v-4L16.5 3.5z" />
              </svg>
            </button>
          </div>
          
          <div className="text-lg text-slate-700 font-medium mb-1">{course.title}</div>
          <div className="text-slate-600 text-sm">Багш: {course.teacher}</div>
        </div>
        
        <div className="flex gap-3 items-start">
          {/* Stats */}
          <div className="flex gap-2">
            <div className="flex flex-col items-center bg-white px-4 py-3 rounded-lg shadow-sm min-w-[80px]">
              <span className="text-2xl font-bold text-slate-800">{group.members.length}</span>
              <span className="text-xs text-slate-500">Гишүүд</span>
            </div>
            <div className="flex flex-col items-center bg-white px-4 py-3 rounded-lg shadow-sm min-w-[80px]">
              <span className="text-2xl font-bold text-slate-800">{group.labs.length}</span>
              <span className="text-xs text-slate-500">Лаб</span>
            </div>
            <div className="flex flex-col items-center bg-white px-4 py-3 rounded-lg shadow-sm min-w-[80px]">
              <span className="text-2xl font-bold text-slate-800">{group.assignments.length}</span>
              <span className="text-xs text-slate-500">Даалгавар</span>
            </div>
            <div className="flex flex-col items-center bg-white px-4 py-3 rounded-lg shadow-sm min-w-[80px]">
              <span className="text-2xl font-bold text-blue-600">{avgGrade}%</span>
              <span className="text-xs text-slate-500">Дундаж</span>
            </div>
          </div>

          {/* Favourite Button */}
          <button
            onClick={toggleFavourite}
            className="p-3 rounded-lg bg-white hover:bg-slate-50 transition-colors shadow-sm"
            title={group.favourites ? 'Таалагдсаныг болиулах' : 'Таалагдсан болгох'}
          >
            {group.favourites ? (
              <svg className="w-5 h-5" fill="#FF407A" stroke="#FF407A" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="#888" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
              </svg>
            )}
          </button>
        </div>
      </div>
      
      {/* Tabs */}
      <div className="flex gap-6 border-b-2 border-slate-200 mb-8">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 px-1 font-medium transition-colors relative ${
            activeTab === 'overview'
              ? 'text-sky-500 font-semibold'
              : 'text-slate-500 hover:text-sky-500'
          }`}
        >
          Тойм
          {activeTab === 'overview' && (
            <span className="absolute left-0 right-0 bottom-[-2px] h-[3px] bg-sky-500 rounded-t" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('members')}
          className={`pb-3 px-1 font-medium transition-colors relative ${
            activeTab === 'members'
              ? 'text-sky-500 font-semibold'
              : 'text-slate-500 hover:text-sky-500'
          }`}
        >
          Гишүүд ({group.members.length})
          {activeTab === 'members' && (
            <span className="absolute left-0 right-0 bottom-[-2px] h-[3px] bg-sky-500 rounded-t" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('labs')}
          className={`pb-3 px-1 font-medium transition-colors relative ${
            activeTab === 'labs'
              ? 'text-sky-500 font-semibold'
              : 'text-slate-500 hover:text-sky-500'
          }`}
        >
          Лаборатори ({group.labs.length})
          {activeTab === 'labs' && (
            <span className="absolute left-0 right-0 bottom-[-2px] h-[3px] bg-sky-500 rounded-t" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('assignments')}
          className={`pb-3 px-1 font-medium transition-colors relative ${
            activeTab === 'assignments'
              ? 'text-sky-500 font-semibold'
              : 'text-slate-500 hover:text-sky-500'
          }`}
        >
          Бие даалт ({group.assignments.length})
          {activeTab === 'assignments' && (
            <span className="absolute left-0 right-0 bottom-[-2px] h-[3px] bg-sky-500 rounded-t" />
          )}
        </button>
      </div>
      
      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Багийн мэдээлэл</h3>
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="text-sm text-slate-600 mb-1">Багийн нэр</div>
              <div className="text-lg font-medium text-slate-800">{group.name}</div>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="text-sm text-slate-600 mb-1">Хичээл</div>
              <div className="text-lg font-medium text-slate-800">{course.title}</div>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="text-sm text-slate-600 mb-1">Гишүүдийн тоо</div>
              <div className="text-lg font-medium text-slate-800">{group.members.length} оюутан</div>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="text-sm text-slate-600 mb-1">Дундаж оноо</div>
              <div className="flex items-center gap-3">
                <div className="text-lg font-medium text-slate-800">{avgGrade}%</div>
                <div className="flex-1 bg-slate-200 rounded-full h-2 max-w-xs">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{ 
                      width: `${avgGrade}%`,
                      backgroundColor: group.colour
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Members Tab */}
      {activeTab === 'members' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Багийн гишүүд</h3>
            
            {members.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <p className="text-lg">Гишүүд байхгүй байна</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Нэр</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Код</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Оноо</th>
                      <th className="px-6 py-4"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((student) => {
                      const gradeVal = group.grades?.[student.id] !== undefined ? group.grades[student.id] : 0;
                      
                      return (
                        <tr key={student.id} className="border-t border-slate-200 hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={generateAvatar(
                                  student.name.split(' ').map(s => s.charAt(0)).join(''),
                                  student.avatarColor
                                )}
                                alt={student.name}
                                className="w-10 h-10 rounded-full border-2 border-slate-100"
                              />
                              <span className="font-medium text-slate-700">{student.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-600">{student.code}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={gradeVal}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10);
                                  if (!isNaN(val) && val >= 0 && val <= 100) {
                                    handleUpdateGrade(student.id, val);
                                  }
                                }}
                                className="w-20 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                              <div className="w-24 bg-slate-200 rounded-full h-2">
                                <div
                                  className="h-2 rounded-full transition-all"
                                  style={{ 
                                    width: `${gradeVal}%`,
                                    backgroundColor: group.colour
                                  }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleRemoveMember(student.id)}
                              className="p-2 rounded-lg hover:bg-red-50 transition-colors group"
                              title="Гишүүнийг хасах"
                            >
                              <svg className="w-5 h-5 text-slate-400 group-hover:text-red-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Add Member Section */}
{availableStudents.length > 0 && (
  <div className="bg-white rounded-xl p-6 shadow-sm">
    <h4 className="text-lg font-semibold text-slate-800 mb-4">
      Гишүүн нэмэх
    </h4>

    {/* Search box */}
    <input
      type="text"
      placeholder="Хайх (нэр, код)..."
      className="w-full px-4 py-3 border border-slate-300 rounded-lg mb-4
                 focus:outline-none focus:ring-2 focus:ring-blue-500"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />

    {/* Scrollable list */}
    <div className="max-h-60 overflow-y-auto border rounded-lg mb-4">
      {filteredStudents.map((s) => (
        <label
          key={s.id}
          className="flex items-center gap-3 px-4 py-2 border-b last:border-none cursor-pointer hover:bg-slate-50"
        >
          <input
            type="checkbox"
            checked={selectedStudents.includes(s.id)}
            onChange={() => toggleStudent(s.id)}
            className="w-5 h-5"
          />
          <span className="text-slate-800">
            {s.name} ({s.code})
          </span>
        </label>
      ))}

      {filteredStudents.length === 0 && (
        <p className="text-center py-3 text-slate-500">Үр дүн олдсонгүй</p>
      )}
    </div>

    {/* Add button */}
    <button
      onClick={handleAddMany}
      disabled={selectedStudents.length === 0}
      className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 
                 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
      Сонгосон {selectedStudents.length} гишүүн нэмэх
    </button>
  </div>
)}

        </div>
      )}
      
      {/* Labs Tab */}
      {activeTab === 'labs' && (
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Лаборатори</h3>
          {group.labs.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
              </svg>
              <p className="text-lg">Лабораторийн ажил байхгүй байна</p>
            </div>
          ) : (
            <div className="space-y-3">
              {group.labs.map(lab => (
                <div key={lab.id} className="p-4 bg-slate-50 rounded-lg border-l-4 border-blue-500">
                  <div className="font-medium text-slate-700 mb-1">{lab.title}</div>
                  <div className="text-sm text-slate-500">{lab.date}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      {/* Assignments Tab */}
      {activeTab === 'assignments' && (
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Бие даалт</h3>
          {group.assignments.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="4" y="4" width="16" height="16" rx="2" ry="2" />
                <path d="M8 12h8M8 16h5" />
              </svg>
              <p className="text-lg">Бие даалтын ажил байхгүй байна</p>
            </div>
          ) : (
            <div className="space-y-3">
              {group.assignments.map(a => (
                <div key={a.id} className="p-4 bg-slate-50 rounded-lg border-l-4 border-green-500">
                  <div className="font-medium text-slate-700 mb-1">{a.title}</div>
                  <div className="text-sm text-slate-500">{a.date}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
};

export default GroupDetail;