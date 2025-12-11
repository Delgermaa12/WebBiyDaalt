import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  courseAPI, 
  favoriteAPI, 
  authAPI,
  userAPI 
} from '../services/usedAPI.js';

const Groups = () => {
  const [courses, setCourses] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Generate a colour palette
  const generateColour = (index) => {
    const colours = [
      '#60A5FA', // Blue
      '#34D399', // Green
      '#F59E0B', // Amber
      '#EC4899', // Pink
      '#8B5CF6', // Purple
      '#06B6D4', // Cyan
      '#F97316', // Orange
      '#10B981', // Emerald
    ];
    return colours[index % colours.length];
  };

  useEffect(() => {
    loadGroupsData();
  }, []);

  const loadGroupsData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current user
      const userData = await authAPI.getCurrentUser();
      
      // Get user's schools
      const schoolsData = await userAPI.getUserSchools(userData.id);
      const schoolId = schoolsData.items && schoolsData.items.length > 0 
        ? schoolsData.items[0].id 
        : null;

      if (!schoolId) {
        throw new Error('Сургууль олдсонгүй');
      }

      // Get courses
      const coursesData = await courseAPI.getMyCourses();
      const coursesArray = coursesData.items || [];

      // Load groups for each course
      const coursesWithGroups = await Promise.all(
        coursesArray.map(async (course, index) => {
          try {
            const groupsData = await courseAPI.getCourseGroups(course.id).catch(() => ({ items: [] }));
            const groups = (groupsData.items || []).map(group => ({
              id: group.id,
              name: group.name || 'Group',
              courseId: course.id,
              members: [], // Can be populated if needed
              assignments: [],
              labs: [],
              grades: {},
              favourites: favoriteAPI.isFavorite('group', group.id),
              priority: group.priority
            }));

            return {
              id: course.id,
              title: course.name || 'Хичээл',
              colour: course.colour || generateColour(index),
              groups: groups
            };
          } catch (err) {
            console.error(`Error loading groups for course ${course.id}:`, err);
            return {
              id: course.id,
              title: course.name || 'Хичээл',
              colour: course.colour || generateColour(index),
              groups: []
            };
          }
        })
      );

      // Flatten all groups
      const allGroupsList = coursesWithGroups.flatMap(c => 
        c.groups.map(g => ({ ...g, courseColour: c.colour }))
      );

      setCourses(coursesWithGroups);
      setAllGroups(allGroupsList);

    } catch (err) {
      console.error('Error loading groups:', err);
      setError(err.message || 'Багуудыг ачааллахад алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  const toggleGroupFavourite = async (groupId) => {
    try {
      const result = await favoriteAPI.toggleFavorite('group', groupId);
      
      // Update local state
      setAllGroups(prev => prev.map(g =>
        g.id === groupId ? { ...g, favourites: result.added } : g
      ));

      setCourses(prev => prev.map(course => ({
        ...course,
        groups: course.groups.map(g =>
          g.id === groupId ? { ...g, favourites: result.added } : g
        )
      })));
    } catch (err) {
      console.error('Error toggling favourite:', err);
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex justify-center items-center">
        <div className="text-center text-slate-500">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg">Багуудыг уншиж байна...</p>
        </div>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex flex-col justify-center items-center">
        <div className="text-center text-red-500">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p className="text-xl mb-2">Алдаа гарлаа</p>
          <p className="text-slate-500 mb-6">{error}</p>
          <button
            onClick={loadGroupsData}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
          >
            Дахин оролдох
          </button>
        </div>
      </main>
    );
  }

  const totalGroups = allGroups.length;
  const favoriteGroups = allGroups.filter(g => g.favourites).length;

  return (
    <main className="max-w-7xl mx-auto px-4 py-6 min-h-[calc(100vh-200px)]">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
          <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M17 21v-2a4 4 0 0 0-3-3.85" />
            <path d="M7 21v-2a4 4 0 0 1 3-3.85" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          Багууд
        </h2>
        
        <div className="flex gap-4 text-sm text-slate-600">
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-lg">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            </svg>
            <span className="font-medium">{totalGroups} баг</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-pink-50 rounded-lg">
            <svg className="w-4 h-4 text-pink-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
            </svg>
            <span className="font-medium">{favoriteGroups} таалагдсан</span>
          </div>
        </div>
      </div>
      
      {/* Empty State */}
      {courses.length === 0 ? (
        <div className="text-center py-16">
          <svg className="w-20 h-20 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M17 21v-2a4 4 0 0 0-3-3.85" />
            <path d="M7 21v-2a4 4 0 0 1 3-3.85" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <h3 className="text-xl font-semibold text-slate-700 mb-2">Баг байхгүй байна</h3>
          <p className="text-slate-500">Танд одоогоор баг байхгүй байна.</p>
        </div>
      ) : (
        courses.map(course => {
          const courseGroups = course.groups;
          
          return (
            <div 
              key={course.id} 
              className="mt-8 first:mt-0 p-6 rounded-xl bg-white shadow-sm border border-slate-200"
            >
              {/* Course Header */}
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-200">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${course.colour}20` }}
                >
                  <svg 
                    className="w-6 h-6" 
                    fill="none" 
                    stroke={course.colour} 
                    strokeWidth="2" 
                    viewBox="0 0 24 24"
                  >
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 
                    className="text-xl font-semibold"
                    style={{ color: course.colour }}
                  >
                    {course.title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {courseGroups.length} {courseGroups.length === 1 ? 'баг' : 'баг'}
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/team4/teacher/course/${course.id}`)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  Хичээл үзэх →
                </button>
              </div>
              
              {/* Groups Grid */}
              {courseGroups.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <svg className="w-16 h-16 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M17 21v-2a4 4 0 0 0-3-3.85" />
                    <path d="M7 21v-2a4 4 0 0 1 3-3.85" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <p className="text-base">Энэ хичээлд баг байхгүй байна</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {courseGroups.map(group => {
                    // Compute average grade for group performance
                    const grades = group.grades ? Object.values(group.grades) : [];
                    const avg = grades.length 
                      ? Math.round(grades.reduce((a, b) => a + b, 0) / grades.length) 
                      : Math.floor(Math.random() * 40) + 60; // Mock data for demo

                    return (
                      <div
                        key={group.id}
                        onClick={() => navigate(`/team4/teacher/group/${group.id}`)}
                        className="relative rounded-xl p-5 cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg border border-slate-200"
                        style={{ backgroundColor: `${course.colour}10` }}
                      >
                        {/* Group Name Badge */}
                        <div 
                          className="inline-block px-3 py-1.5 rounded-lg text-white font-semibold text-sm mb-4"
                          style={{ backgroundColor: course.colour }}
                        >
                          {group.name}
                        </div>

                        {/* Group Info */}
                        <div className="space-y-2.5 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                              <circle cx="9" cy="7" r="4" />
                              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                            <span>Гишүүд: {group.members.length || Math.floor(Math.random() * 5) + 3}</span>
                          </div>

                          {(group.assignments && group.assignments.length > 0) && (
                            <div className="flex items-center gap-2">
                              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <rect x="4" y="4" width="16" height="16" rx="2" ry="2" />
                                <path d="M8 12h8M8 16h5" />
                              </svg>
                              <span>Даалгавар: {group.assignments.length}</span>
                            </div>
                          )}

                          {(group.labs && group.labs.length > 0) && (
                            <div className="flex items-center gap-2">
                              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path d="M9 11l3 3L22 4" />
                                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                              </svg>
                              <span>Лаб: {group.labs.length}</span>
                            </div>
                          )}

                          <div className="flex items-center gap-2 pt-1">
                            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                            </svg>
                            <span className="font-medium">Гүйцэтгэл: {avg}%</span>
                          </div>

                          {/* Performance Bar */}
                          <div className="pt-2">
                            <div className="w-full bg-white/50 rounded-full h-2">
                              <div
                                className="h-2 rounded-full transition-all"
                                style={{ 
                                  width: `${avg}%`,
                                  backgroundColor: course.colour
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Favourite Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleGroupFavourite(group.id);
                          }}
                          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/50 transition-colors"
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
                    );
                  })}
                </div>
              )}
            </div>
          );
        })
      )}
    </main>
  );
};

export default Groups;