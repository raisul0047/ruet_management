import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { noticeService, courseService } from '../services/api.ts';
import type { Notice, Course } from '../types/index.ts';

export const StudentDashboard: React.FC = () => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [courseMaterials, setCourseMaterials] = useState<any>({});
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  
  // Course Registration States
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedSemester, setSelectedSemester] = useState<string>('');
  const [filteredCoursesForReg, setFilteredCoursesForReg] = useState<any[]>([]);
  const [selectedCourseIds, setSelectedCourseIds] = useState<Set<string>>(new Set());
  const [registrationMessage, setRegistrationMessage] = useState('');
  const [registrationMessageType, setRegistrationMessageType] = useState<'success' | 'error' | ''>('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (): Promise<void> => {
    try {
      setLoading(true);
      await fetchNotices();
      await fetchCourses();
      await fetchAvailableCourses();
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const fetchNotices = async (): Promise<void> => {
    try {
      const response = await noticeService.getStudentNotices({ page: 1, limit: 10 });
      setNotices(response.data.data || response.data || []);
    } catch (error) {
      console.error('Failed to load notices:', error);
      toast.error('Failed to load notices');
    }
  };

  const fetchCourses = async (): Promise<void> => {
    try {
      const response = await courseService.getStudentCourses();
      const coursesData = response.data?.data || response.data || [];
      setCourses(coursesData);
      
      // Fetch materials for each course
      for (const course of coursesData) {
        try {
          const materialsRes = await courseService.getCourseMaterials(course._id);
          setCourseMaterials((prev: any) => ({
            ...prev,
            [course._id]: materialsRes.data?.data || []
          }));
        } catch (err) {
          console.log('Could not load materials for course:', course._id);
        }
      }
    } catch (error) {
      console.error('Failed to load courses:', error);
      toast.error('Failed to load courses');
    }
  };

  const fetchAvailableCourses = async (): Promise<void> => {
    try {
      const response = await courseService.getCourses();
      const allCourses = response.data?.data || response.data || [];
      const enrolledIds = courses.map(c => c._id);
      const available = allCourses.filter((c: Course) => !enrolledIds.includes(c._id));
      setAvailableCourses(available);
    } catch (error) {
      console.error('Failed to load available courses:', error);
    }
  };

  const getYearSemesterPrefix = (year: string, semester: string): string => {
    return `${year}${semester}`;
  };

  const filterCoursesByYearSemester = (year: string, semester: string) => {
    const prefix = getYearSemesterPrefix(year, semester);
    const filtered = availableCourses.filter((course: any) => {
      // Match courses where courseCode starts with year+semester
      // e.g., "ETE 1110" for 1st year odd = prefix 11
      const coursePrefix = course.courseCode?.split(' ')[1]?.substring(0, 2) || '';
      return coursePrefix === prefix;
    });
    setFilteredCoursesForReg(filtered);
  };

  const handleYearChange = (year: string) => {
    setSelectedYear(year);
    setSelectedSemester('');
    setFilteredCoursesForReg([]);
    setSelectedCourseIds(new Set());
  };

  const handleSemesterChange = (semester: string) => {
    setSelectedSemester(semester);
    setSelectedCourseIds(new Set());
    if (selectedYear) {
      filterCoursesByYearSemester(selectedYear, semester);
    }
  };

  const handleCourseSelection = (courseId: string, courseType: string) => {
    const newSelected = new Set(selectedCourseIds);
    
    if (newSelected.has(courseId)) {
      newSelected.delete(courseId);
    } else {
      // Check constraints for theory courses
      if (courseType === 'theory') {
        const theoryCourses = Array.from(newSelected).filter(id => {
          const course = filteredCoursesForReg.find(c => c._id === id);
          return course?.type === 'theory';
        });
        
        if (theoryCourses.length >= 5) {
          toast.error('Maximum 5 theory courses allowed per semester');
          return;
        }
      }
      
      newSelected.add(courseId);
    }
    
    setSelectedCourseIds(newSelected);
  };

  const handleBulkRegistration = async () => {
    if (selectedCourseIds.size === 0) {
      setRegistrationMessageType('error');
      setRegistrationMessage('Please select at least one course');
      return;
    }

    try {
      const courseIds = Array.from(selectedCourseIds);
      
      // Call bulk registration endpoint
      await courseService.registerCourses(courseIds);
      
      setRegistrationMessageType('success');
      setRegistrationMessage(`Successfully registered for ${courseIds.length} course(s)!`);
      toast.success('Courses registered successfully');
      
      // Clear selections
      setSelectedCourseIds(new Set());
      setSelectedYear('');
      setSelectedSemester('');
      setFilteredCoursesForReg([]);
      
      // Refresh enrolled courses
      setTimeout(() => {
        fetchData();
      }, 1000);
    } catch (error: any) {
      setRegistrationMessageType('error');
      const errorMsg = error.response?.data?.message || 'Failed to register courses';
      setRegistrationMessage(errorMsg);
      toast.error(errorMsg);
    }
  };

  // ============ Components ============
  const TabNavigation = () => (
    <div className="tabs">
      <button
        className={`tab-button ${activeTab === 'dashboard' ? 'active' : ''}`}
        onClick={() => setActiveTab('dashboard')}
      >
        Dashboard
      </button>
      <button
        className={`tab-button ${activeTab === 'courses' ? 'active' : ''}`}
        onClick={() => setActiveTab('courses')}
      >
        My Courses
      </button>
      <button
        className={`tab-button ${activeTab === 'registration' ? 'active' : ''}`}
        onClick={() => setActiveTab('registration')}
      >
        Course Registration
      </button>
      <button
        className={`tab-button ${activeTab === 'materials' ? 'active' : ''}`}
        onClick={() => setActiveTab('materials')}
      >
        Course Materials
      </button>
      <button
        className={`tab-button ${activeTab === 'notices' ? 'active' : ''}`}
        onClick={() => setActiveTab('notices')}
      >
        Notices
      </button>
    </div>
  );

  const DashboardTab = () => (
    <div className="dashboard-stats">
      <h2>Welcome to Student Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>📚 Courses</h3>
          <p className="stat-number">{courses.length}</p>
          <p className="stat-label">Enrolled Courses</p>
        </div>
        <div className="stat-card">
          <h3>📚 Materials</h3>
          <p className="stat-number">{Object.values(courseMaterials).reduce((sum: number, materials: any) => sum + (materials?.length || 0), 0)}</p>
          <p className="stat-label">Available Materials</p>
        </div>
        <div className="stat-card">
          <h3>📢 Notices</h3>
          <p className="stat-number">{notices.length}</p>
          <p className="stat-label">Recent Notices</p>
        </div>
      </div>
    </div>
  );

  const CoursesTab = () => {
    const [showYearSelection, setShowYearSelection] = useState<boolean>(true);
    const [coursesFilterYear, setCoursesFilterYear] = useState<string>('');
    const [coursesFilterSemester, setCoursesFilterSemester] = useState<string>('');

    const handleYearSelect = (year: string) => {
      setCoursesFilterYear(year);
      setCoursesFilterSemester('');
    };

    const handleSemesterSelect = (semester: string) => {
      setCoursesFilterSemester(semester);
      setShowYearSelection(false);
    };

    const handleBackToYears = () => {
      setShowYearSelection(true);
      setCoursesFilterYear('');
      setCoursesFilterSemester('');
    };

    // Filter enrolled courses by year and semester
    const filteredEnrolledCourses = courses.filter((course: any) => {
      if (!coursesFilterYear || !coursesFilterSemester) return false;
      
      const courseNumber = course.courseCode?.split(' ')[1] || '';
      if (courseNumber.length < 2) return false;
      
      const courseYear = courseNumber.substring(0, 1);
      const courseSemester = courseNumber.substring(1, 2);
      
      return courseYear === coursesFilterYear && courseSemester === coursesFilterSemester;
    });

    // Get course counts per year for enrolled courses
    const getEnrolledCountForYear = (year: string) => {
      return courses.filter(c => {
        const courseNumber = c.courseCode?.split(' ')[1] || '';
        return courseNumber.substring(0, 1) === year;
      }).length;
    };

    return (
      <div className="courses-section">
        <h2>My Enrolled Courses</h2>

        {loading ? (
          <p>Loading courses...</p>
        ) : (
          <>
            {/* Year & Semester Selection Grid - Always Show */}
            {showYearSelection && coursesFilterYear === '' && (
              <div className="selection-container">
                <h3 className="selection-header">
                  📚 Select Year to View Courses
                </h3>
                <div className="selection-grid">
                  {['1', '2', '3', '4'].map((year) => (
                    <div
                      key={year}
                      onClick={() => handleYearSelect(year)}
                      className="selection-card"
                    >
                      <h3>{year}{year === '1' ? 'st' : year === '2' ? 'nd' : year === '3' ? 'rd' : 'th'} Year</h3>
                      <p>
                        {getEnrolledCountForYear(year)} enrolled
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Semester Selection */}
            {coursesFilterYear && coursesFilterSemester === '' && (
              <div className="selection-container">
                <div className="header-with-back">
                  <button
                    onClick={handleBackToYears}
                    className="back-button"
                  >
                    ← Back
                  </button>
                  <h3>
                    📅 Select Semester for Year {coursesFilterYear}
                  </h3>
                </div>
                <div className="semester-grid">
                  <div
                    onClick={() => handleSemesterSelect('1')}
                    className="selection-card semester-odd"
                  >
                    <h3>Odd Semester</h3>
                    <p>
                      Semester {parseInt(coursesFilterYear) * 2 - 1}
                    </p>
                  </div>
                  <div
                    onClick={() => handleSemesterSelect('2')}
                    className="selection-card semester-even"
                  >
                    <h3>Even Semester</h3>
                    <p>
                      Semester {parseInt(coursesFilterYear) * 2}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Courses Display Header */}
            {coursesFilterYear && coursesFilterSemester && (
              <div style={{ marginBottom: '2rem' }}>
                <div className="header-with-back">
                  <button
                    onClick={handleBackToYears}
                    className="back-button"
                  >
                    ← Back
                  </button>
                  <h3>
                    📚 Year {coursesFilterYear} - Semester {parseInt(coursesFilterYear) * 2 - (coursesFilterSemester === '1' ? 1 : 0)}
                  </h3>
                </div>
              </div>
            )}

            {/* Courses Grid */}
            {coursesFilterYear && coursesFilterSemester && (
              <>
                {filteredEnrolledCourses.length === 0 ? (
                  <div className="empty-state-box">
                    <p>
                      <i className="fas fa-info-circle" style={{ marginRight: '0.5rem' }}></i>
                      No enrolled courses for this selection yet.
                    </p>
                  </div>
                ) : (
                  <div className="course-display-grid">
                    {filteredEnrolledCourses.map((course) => (
                      <div 
                        key={course._id} 
                        onClick={() => setSelectedCourse(course)}
                        className="course-gradient-card"
                      >
                        <div className="course-code-badge">
                          {course.courseCode}
                        </div>
                        <div className="course-info">
                          <h3>{course.name || course.courseName}</h3>
                          <p>{course.description}</p>
                        </div>
                        <div className="course-footer">
                          <span>Credits: {course.credits}</span>
                          <span>{course.type || 'Course'}</span>
                        </div>
                        <div className="course-materials-info">
                          📁 {courseMaterials[course._id]?.length || 0} materials
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Course Details Modal */}
            {selectedCourse && (
              <div className="modal-overlay" onClick={() => setSelectedCourse(null)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  {/* Modal Header */}
                  <div className="modal-header">
                    <div>
                      <h2>{selectedCourse.name || selectedCourse.courseName}</h2>
                      <p>{selectedCourse.courseCode} • {selectedCourse.credits} Credits</p>
                    </div>
                    <button
                      onClick={() => setSelectedCourse(null)}
                      className="modal-close-btn"
                    >
                      ×
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="modal-body">
                    <div className="modal-section">
                      <h3>Course Description</h3>
                      <p style={{ color: '#374151', lineHeight: '1.6' }}>{selectedCourse.description}</p>
                    </div>

                    <div className="modal-section">
                      <h3>📚 Course Materials</h3>
                      {!courseMaterials[selectedCourse._id] || courseMaterials[selectedCourse._id].length === 0 ? (
                        <div className="no-materials">
                          <p>No materials available yet</p>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          {courseMaterials[selectedCourse._id].map((material: any) => (
                            <div key={material._id} className="material-item">
                              <div style={{ flex: 1 }}>
                                <p className="material-name">
                                  <i className="fas fa-file" style={{ marginRight: '0.5rem' }}></i>
                                  {material.fileName}
                                </p>
                                <p className="material-date">
                                  Uploaded: {new Date(material.uploadedAt).toLocaleDateString()}
                                </p>
                              </div>
                              <a
                                href={material.fileUrl.startsWith('http') ? material.fileUrl : `http://localhost:5000${material.fileUrl}`}
                                download
                                className="download-button"
                              >
                                <i className="fas fa-download"></i> Download
                              </a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const CourseRegistrationTab = () => (
    <div className="course-registration-section">
      <h2>Course Registration - Select Year & Semester</h2>

      {/* Year & Semester Selection */}
      <div className="selection-container">
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem'}}>
          {/* Year Selection */}
          <div>
            <label className="label-required">
              📚 Select Year *
            </label>
            <select
              value={selectedYear}
              onChange={(e) => handleYearChange(e.target.value)}
            >
              <option value="">Choose a year...</option>
              <option value="1">1st Year</option>
              <option value="2">2nd Year</option>
              <option value="3">3rd Year</option>
              <option value="4">4th Year</option>
            </select>
          </div>

          {/* Semester Selection */}
          <div>
            <label className="label-required">
              📅 Select Semester *
            </label>
            <select
              value={selectedSemester}
              onChange={(e) => handleSemesterChange(e.target.value)}
              disabled={!selectedYear}
            >
              <option value="">Choose a semester...</option>
              <option value="1">Odd Semester ({selectedYear ? `${parseInt(selectedYear)*2-1}` : ''})</option>
              <option value="2">Even Semester ({selectedYear ? `${parseInt(selectedYear)*2}` : ''})</option>
            </select>
          </div>
        </div>

        {selectedYear && selectedSemester && (
          <div className="info-box">
            <i className="fas fa-info-circle"></i> {' '}
            Year {selectedYear}, Semester {selectedSemester === '1' ? parseInt(selectedYear)*2-1 : parseInt(selectedYear)*2} - Showing {filteredCoursesForReg.length} course(s)
          </div>
        )}
      </div>

      {/* Course Selection */}
      {selectedYear && selectedSemester && (
        <>
          <div className="course-selection-box">
            <h3>Available Courses</h3>
            <p className="course-selection-info">
              Theory courses: {selectedCourseIds.size > 0 ? Array.from(selectedCourseIds).filter(id => {
                const course = filteredCoursesForReg.find(c => c._id === id);
                return course?.type === 'theory';
              }).length : 0} / 5 | 
              Sessional courses: {selectedCourseIds.size > 0 ? Array.from(selectedCourseIds).filter(id => {
                const course = filteredCoursesForReg.find(c => c._id === id);
                return course?.type !== 'theory';
              }).length : 0} (unlimited)
            </p>

            {filteredCoursesForReg.length === 0 ? (
              <div className="empty-state-box" style={{background: '#fef3c7', borderColor: '#fcd34d'}}>
                <i className="fas fa-inbox" style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'block' }}></i>
                No courses available for this year and semester combination
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                {filteredCoursesForReg.map((course: any) => {
                  const isSelected = selectedCourseIds.has(course._id);
                  const isTheory = course.type === 'theory';
                  
                  return (
                    <div
                      key={course._id}
                      onClick={() => handleCourseSelection(course._id, course.type)}
                      className={`course-item ${isSelected ? 'selected' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="course-checkbox"
                      />
                      <div className="course-item-content">
                        <p className="course-item-title">
                          {course.courseCode} - {course.name}
                        </p>
                        <div className="course-item-meta">
                          <span>{isTheory ? '📖 Theory' : '💻 Sessional'}</span>
                          <span>{course.credits} Credits</span>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="selected-badge">
                          Selected
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Registration Message */}
          {registrationMessage && (
            <div className={registrationMessageType === 'success' ? 'message-box-success' : 'message-box-error'}>
              <i className={`fas fa-${registrationMessageType === 'success' ? 'check-circle' : 'exclamation-circle'}`}></i>
              {registrationMessage}
            </div>
          )}

          {/* Register Button */}
          {filteredCoursesForReg.length > 0 && (
            <div className="button-group">
              <button
                onClick={handleBulkRegistration}
                disabled={selectedCourseIds.size === 0}
                className="register-button"
              >
                <i className="fas fa-check-circle" style={{ marginRight: '0.5rem' }}></i>
                Register {selectedCourseIds.size > 0 ? `(${selectedCourseIds.size})` : 'Courses'}
              </button>
              <button
                onClick={() => {
                  setSelectedCourseIds(new Set());
                  setRegistrationMessage('');
                }}
                className="clear-button"
              >
                <i className="fas fa-redo" style={{ marginRight: '0.5rem' }}></i>
                Clear Selection
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );

  const MaterialsTab = () => (
    <div className="materials-section">
      <h2>Course Materials</h2>

      {loading ? (
        <p>Loading materials...</p>
      ) : Object.keys(courseMaterials).length === 0 || Object.values(courseMaterials).every((m: any) => !m || m.length === 0) ? (
        <p style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
          No course materials available yet.
        </p>
      ) : (
        <div className="materials-container">
          {courses.map((course) => {
            const materials = courseMaterials[course._id] || [];
            if (materials.length === 0) return null;

            return (
              <div key={course._id} className="material-course-section">
                <h3 className="material-course-title">
                  {course.courseCode} - {course.name || course.courseName}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {materials.map((material: any) => (
                    <div key={material._id} className="material-item">
                      <div>
                        <p className="material-name">
                          <i className="fas fa-file-pdf" style={{ marginRight: '0.5rem', color: '#ef4444' }}></i>
                          {material.fileName}
                        </p>
                        <p className="material-date">
                          📅 {new Date(material.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <a
                        href={material.fileUrl.startsWith('http') ? material.fileUrl : `http://localhost:5000${material.fileUrl}`}
                        download
                        className="download-button"
                      >
                        <i className="fas fa-download"></i> Download
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const NoticesTab = () => (
    <div className="notices-section">
      <h2>Notices Feed</h2>

      {loading ? (
        <p>Loading notices...</p>
      ) : notices.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
          No notices yet.
        </p>
      ) : (
        <div className="notices-list">
          {notices.map((notice) => (
            <div key={notice._id} className="notice-card" style={{
              marginBottom: '1rem'
            }}>
              <div className="notice-header">
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>{notice.title}</h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#6b7280' }}>
                  📅 {new Date(notice.publishDate || notice.createdAt).toLocaleDateString()} | 
                  <span style={{ marginLeft: '0.5rem' }}>👤 {notice.creatorName || 'Admin'}</span>
                </p>
              </div>
              <p className="notice-content" style={{ color: '#374151', lineHeight: '1.6', margin: '0 0 1rem 0' }}>
                {notice.content}
              </p>
              
              {notice.attachments && notice.attachments.length > 0 && (
                <div className="notice-card-attachment">
                  {notice.attachments.map((attachment: any, index: number) => (
                    <a
                      key={index}
                      href={attachment.fileUrl.startsWith('http') ? attachment.fileUrl : `http://localhost:5000${attachment.fileUrl}`}
                      download
                      className="attachment-link"
                      style={{
                        display: 'inline-block',
                        marginRight: '0.5rem',
                        marginBottom: '0.5rem'
                      }}
                    >
                      <i className="fas fa-download"></i> {attachment.fileName}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="admin-dashboard">
      <h1>Student Dashboard</h1>

      <TabNavigation />

      <div className="content">
        {activeTab === 'dashboard' && <DashboardTab />}
        {activeTab === 'courses' && <CoursesTab />}
        {activeTab === 'registration' && <CourseRegistrationTab />}
        {activeTab === 'materials' && <MaterialsTab />}
        {activeTab === 'notices' && <NoticesTab />}
      </div>
    </div>
  );
};

export default StudentDashboard;
