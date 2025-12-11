// File: pages/SchoolSelector.jsx (or similar)
'use client';
import { useNavigate } from 'react-router-dom';
import { useContext, useEffect, useState } from 'react';
import { UserContext } from '../../contexts/UserContext';
import { schoolAPI } from '../services/usedAPI';

export const SchoolSelector = () => {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleSchoolSelection = async () => {
      try {
    
        setLoading(true);
        const response = await schoolAPI.getMySchools();
      
        if (!response || !response.items) {
          setError('Сургуулиудыг ачаалах боломжгүй');
          return;
        }

        const schoolList = response.items;
        if (schoolList.length === 0) {
       
          const selectedSchool = schoolList[0];
          //   localStorage.setItem(
          //     'selectedSchool',
          //     JSON.stringify(selectedSchool)
          //   );

          navigate(`/team4/welcome`, {
            replace: true,
          });
          return;
        }

        // Хэрэв ганц сургууль байвал автоматаар шилжүүлнэ
        if (schoolList.length === 1) {
          localStorage.setItem(
            'currentUser',
            JSON.stringify({
              role: schoolList[0].role.id,
            })
          );

          const selectedSchool = schoolList[0];
          //   localStorage.setItem(
          //     'selectedSchool',
          //     JSON.stringify(selectedSchool)
          //   );
          if (schoolList[0].role.id === 40) {
            navigate(`/team4/teacher`, {
              replace: true,
            });
            return;
          } else {
            navigate(`/team4/student`, {
              replace: true,
            });
            return;
          }
        }

        // Олон сургууль байвал жагсаалтыг харуулнэ
        setSchools(schoolList);
      } catch (err) {
        console.error('Сургуулийн жагсаалт ачаалах алдаа:', err);
        setError('Сервертэй холбогдох боломжгүй');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      handleSchoolSelection();
    }
  }, [user, navigate]);

  const handleSelectSchool = school => {
 
    localStorage.setItem(
      'currentUser',
      JSON.stringify({
        role: school.role.id,
      })
    );
    // localStorage.setItem('selectedSchool', JSON.stringify(school));
    if (school.role.id === 40) {
      navigate(`/team4/teacher`, {
        replace: true,
      });
      return;
    } else {
      navigate(`/team4/student`, {
        replace: true,
      });
      return;
    }
    // navigate(`/team4/school/${school.id}/dashboard`, { replace: true });
  };

  if (loading) {
    return (
      <div className='h-screen flex items-center justify-center'>
        <p className='text-lg'>Сургуулиудыг ачаалж байна...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className='h-screen flex items-center justify-center'>
        <p className='text-red-500'>{error}</p>
      </div>
    );
  }

  return (
    <div className='h-screen flex flex-col items-center justify-center p-8'>
      <div className='w-full max-w-2xl'>
        <h1 className='text-3xl font-bold mb-8 text-center'>
          Сургууль сонгоно уу
        </h1>

        <div className='grid grid-cols-1 gap-4'>
          {schools.map(school => (
            <div
              key={school.id}
              onClick={() => handleSelectSchool(school)}
              className='p-6 border border-gray-200 rounded-lg hover:shadow-lg cursor-pointer transition transform hover:scale-105'>
              <div className='flex items-center gap-4'>
                <img
                  src={
                    school.picture && school.picture !== 'no-image.jpg'
                      ? `/team4/schools/${school.picture}`
                      : '/team4/school-placeholder.png'
                  }
                  alt={school.name}
                  className='w-16 h-16 rounded-lg object-cover'
                />
                <div className='flex-1'>
                  <h2 className='text-xl font-semibold'>{school.name}</h2>
                  <p className='text-gray-600 text-sm'>
                    Роль: {school.role.name}
                  </p>
                  {school.approved_on && (
                    <p className='text-gray-500 text-xs mt-1'>
                      Батлагдсан:{' '}
                      {new Date(school.approved_on).toLocaleDateString('mn-MN')}
                    </p>
                  )}
                </div>
                <div className='text-right'>
                  <span className='text-gray-400'>→</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
