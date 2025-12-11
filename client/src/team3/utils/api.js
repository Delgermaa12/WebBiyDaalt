// fetchData функцийг шууд энд тодорхойлно
const BASE_URL = "https://todu.mn/bs/lms/v1";

const refreshToken = (refresh_token) =>
    fetch(`${BASE_URL}/token/refresh`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ refresh_token })
        }
    )

const fetchData = async (input, method = 'GET', data, isProtected, isText) => {
    const headers = {
        'Content-Type': 'application/json',
    }
    if (isProtected) {
        const token = localStorage.getItem('access_token')
        if (token) {
            headers.Authorization = `Bearer ${token}`
        }
    }
    const init = {
        method: method,
        headers: headers
    }
    if (data) {
        init.body = JSON.stringify(data)
    }
    
    try {
        const response = await fetch(input, init)
        
        if (response.ok) {
            const result = isText ? await response.text() : await response.json()
            return result
        }
        
        // 401, 403 алдаа гарвал token шинэчлэх
        if (response.status === 401 || response.status === 403) {
            const refresh_token = localStorage.getItem('refresh_token')
            if (refresh_token) {
                const refreshResponse = await refreshToken(refresh_token)
                if (refreshResponse.ok) {
                    const tokenData = await refreshResponse.json()
                    if (tokenData.access_token && tokenData.refresh_token) {
                        localStorage.setItem('access_token', tokenData.access_token)
                        localStorage.setItem('refresh_token', tokenData.refresh_token)
                        
                        // Дахин оролдох
                        init.headers.Authorization = `Bearer ${tokenData.access_token}`
                        const retryResponse = await fetch(input, init)
                        if (retryResponse.ok) {
                            const result = isText ? await retryResponse.text() : await retryResponse.json()
                            return result
                        }
                    }
                }
            }
            // Token шинэчлэх амжилтгүй бол нэвтрэх хуудасруу чиглүүлэх
            window.location.href = '/team1'
            throw new Error('Authentication failed')
        }
        
        // Бусад алдаанууд
        const errorText = await response.text()
        throw new Error(`Server error: ${response.status} - ${errorText}`)
        
    } catch (error) {
        console.error('Fetch error:', error)
        throw error
    }
}

export const api = {
  // Хичээлийн мэдээлэл
  async fetchCourses() {
    return fetchData(`${BASE_URL}/courses`, 'GET', undefined, true);
  },

  async fetchCourse(id) {
    return fetchData(`${BASE_URL}/courses/${id}`, 'GET', undefined, true);
  },

  async fetchCourseUsers(courseId) {
    return fetchData(`${BASE_URL}/courses/${courseId}/users`, 'GET', undefined, true);
  },

  // Хичээлийн журнал
  async fetchCourseGradebook(courseId) {
    return fetchData(`${BASE_URL}/courses/${courseId}/gradebook`, 'GET', undefined, true);
  },

  async fetchAttendanceGrades(courseId) {
    return fetchData(`${BASE_URL}/courses/${courseId}/gradebook/attendances`, 'GET', undefined, true);
  },

  async fetchExamGrades(courseId) {
    return fetchData(`${BASE_URL}/courses/${courseId}/gradebook/exams`, 'GET', undefined, true);
  },

  async fetchSubmissionGrades(courseId) {
    return fetchData(`${BASE_URL}/courses/${courseId}/gradebook/submissions`, 'GET', undefined, true);
  },

  // Өөрийн дүн
  async fetchUserCourses(userId) {
    return fetchData(`${BASE_URL}/users/${userId}/courses`, 'GET', undefined, true);
  },

  async fetchUserExams(userId) {
    return fetchData(`${BASE_URL}/users/${userId}/exams`, 'GET', undefined, true);
  },

  // Ирц
  async fetchCourseAttendances(courseId) {
    return fetchData(`${BASE_URL}/courses/${courseId}/attendances`, 'GET', undefined, true);
  },

  async fetchLessonAttendances(lessonId) {
    return fetchData(`${BASE_URL}/lessons/${lessonId}/attendances`, 'GET', undefined, true);
  },

  async updateAttendance(lessonId, userId, data) {
    return fetchData(`${BASE_URL}/lessons/${lessonId}/attendances/${userId}`, 'PUT', data, true);
  },

  async deleteAttendance(lessonId, userId) {
    return fetchData(`${BASE_URL}/lessons/${lessonId}/attendances/${userId}`, 'DELETE', undefined, true);
  },

  // Чөлөөний хүсэлт
  async createLeaveRequest(lessonId, data) {
    return fetchData(`${BASE_URL}/lessons/${lessonId}/attendances`, 'POST', data, true);
  },

  // Ирцийн төрлүүд
  async fetchAttendanceTypes() {
    return fetchData(`${BASE_URL}/attendance-types`, 'GET', undefined, true);
  },

  // Сэдвийн мэдээлэл
  async fetchLesson(lessonId) {
    return fetchData(`${BASE_URL}/lessons/${lessonId}`, 'GET', undefined, true);
  },

  async fetchCourseLessons(courseId) {
    return fetchData(`${BASE_URL}/courses/${courseId}/lessons`, 'GET', undefined, true);
  }
};