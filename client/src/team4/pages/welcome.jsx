// File: pages/Welcome.jsx
'use client';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { schoolAPI } from '../services/usedAPI';

export const Welcome = () => {
  const navigate = useNavigate();
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAllSchools = async () => {
      try {
        setLoading(true);

        const data = await schoolAPI.getAllSchools();
    

        if (data && data.items) {
          setSchools(data.items);
        } else {
          setError('Сургуулиудыг олох боломжгүй');
        }
      } catch (err) {
        console.error('Сургуулийн жагсаалт ачаалах алдаа:', err);
        setError('Сервертэй холбогдох боломжгүй');
      } finally {
        setLoading(false);
      }
    };

    fetchAllSchools();
  }, []);

  const handleSchoolClick = schoolId => {
    navigate(`/team4/welcome/${schoolId}`, { replace: false });
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('currentUser');
    navigate('/team4', { replace: true });
  };

  if (loading) {
    return (
      <div className='h-screen flex items-center justify-center bg-gray-50'>
        <div className='text-center'>
          <div className='inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#49BBBD]'></div>
          <p className='text-lg mt-4 text-gray-700'>
            Сургуулиудыг ачаалж байна...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-[#49BBBD] to-[#3aa3a5] p-8'>
      <div className='max-w-6xl mx-auto'>
        {/* Header */}
        <div className='flex justify-between items-center mb-12'>
          <div>
            <h1 className='text-4xl font-bold text-white mb-2'>
              Тавтай морилно уу
            </h1>
            <p className='text-blue-100'>
              Манай системд бүртгэлтэй сургуулиудаас сонгоно уу
            </p>
          </div>
          <button
            onClick={handleLogout}
            className='px-6 py-2 bg-white text-[#49BBBD] font-medium rounded-full hover:bg-gray-100 transition'>
            Гарах
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className='bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg mb-8'>
            {error}
          </div>
        )}

        {/* Schools Grid */}
        {schools.length > 0 ? (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {schools.map(school => (
              <div
                key={school.id}
                onClick={() => handleSchoolClick(school.id)}
                className='bg-white rounded-xl shadow-lg hover:shadow-2xl transition transform hover:scale-105 cursor-pointer overflow-hidden'>
                {/* School Image */}
                <div className='relative h-48 bg-gray-200 overflow-hidden'>
                  <img
                    src={
                      school.picture && school.picture !== 'no-image.jpg'
                        ? `/team4/school.png`
                        : '/team4/school.png'
                    }
                    alt={school.name}
                    className='w-full h-full object-cover'
                    onError={e => {
                      e.target.src = '/team4/school-placeholder.png';
                    }}
                  />
                  <div className='absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition'></div>
                </div>

                {/* School Info */}
                <div className='p-6'>
                  <h2 className='text-xl font-bold text-gray-800 mb-2 line-clamp-2'>
                    {school.name}
                  </h2>

                  <div className='space-y-2 mb-4'>
                    {school.created_on && (
                      <p className='text-sm text-gray-600'>
                        <span className='font-semibold'>Нэгдсэн:</span>{' '}
                        {new Date(school.created_on).toLocaleDateString(
                          'mn-MN'
                        )}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => handleSchoolClick(school.id)}
                    className='w-full py-2 px-4 bg-[#49BBBD] text-white rounded-lg font-medium hover:bg-[#3aa3a5] transition'>
                    Дэлгэрэнгүй үзэх
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className='bg-white rounded-xl shadow-lg p-12 text-center'>
            <p className='text-lg text-gray-600'>
              Одоогоор сургууль бүртгэлтэй байхгүй байна
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
