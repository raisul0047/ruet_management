import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { courseService, noticeService, adminService } from '../services/api.ts';
import type { Course, Notice } from '../types/index.ts';

export const TeacherDashboard: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [loading, setLoading] = useState<boolean>(true);
  const [series, setSeriesOptions] = useState<any[]>([]);
  const [courseOptions, setCourseOptions] = useState<any[]>([]);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [messageText, setMessageText] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseMaterials, setCourseMaterials] = useState<any[]>([]);
  const [courseStudents, setCourseStudents] = useState<any[]>([]);
  const [materialFile, setMaterialFile] = useState<File | null>(null);
  const [materialMessage, setMaterialMessage] = useState('');
  const [materialMessageType, setMaterialMessageType] = useState<'success' | 'error' | ''>('');
  
  const [noticeFormData, setNoticeFormData] = useState({
    title: '',
    content: '',
    type: 'global',
    series: '',
    course: '',
    attachment: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (): Promise<void> => {
    try {
      setLoading(true);
      await loadSeries();
      await loadCourses();
      await loadTeacherCourses();
      await loadNotices();
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadSeries = async () => {
    try {
      const response = await adminService.getAllSeries();
      let seriesData = response.data?.data || response.data || response || [];
      if (!Array.isArray(seriesData)) {
        seriesData = [];
      }
      setSeriesOptions(seriesData);
    } catch (error) {
      console.error('Failed to load series:', error);
      toast.error('Failed to load series');
    }
  };

  const loadCourses = async () => {
    try {
      const response = await courseService.getCourses();
      let coursesData = response.data?.data || response.data || response || [];
      if (!Array.isArray(coursesData)) {
        coursesData = [];
      }
      setCourseOptions(coursesData);
    } catch (error) {
      console.error('Failed to load courses:', error);
      toast.error('Failed to load courses');
    }
  };

  const loadTeacherCourses = async () => {
    try {
      const response = await courseService.getMyTeacherCourses();
      setCourses(response.data.data);
    } catch (error) {
      console.error('Failed to load teacher courses:', error);
    }
  };

  const loadNotices = async () => {
    try {
      const response = await noticeService.getMyNotices({ page: 1, limit: 20 });
      let noticesData = response.data?.data || response.data || response || [];
      if (!Array.isArray(noticesData)) {
        noticesData = [];
      }
      setNotices(noticesData);
    } catch (error) {
      console.error('Failed to load notices:', error);
      toast.error('Failed to load notices');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setAttachment(files[0]);
      setNoticeFormData({ ...noticeFormData, attachment: files[0].name });
    }
  };

  const handleNoticeSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    
    if (!noticeFormData.title.trim()) {
      setMessageType('error');
      setMessageText('Notice title is required');
      return;
    }

    if (!noticeFormData.content.trim()) {
      setMessageType('error');
      setMessageText('Notice content is required');
      return;
    }

    if (!noticeFormData.type) {
      setMessageType('error');
      setMessageText('Notice type is required');
      return;
    }

    try {
      const submitData = new FormData();
      submitData.append('title', noticeFormData.title);
      submitData.append('content', noticeFormData.content);
      submitData.append('type', noticeFormData.type);
      submitData.append('targetSeries', noticeFormData.series || 'global');
      if (noticeFormData.course) {
        submitData.append('courseId', noticeFormData.course);
      }
      if (attachment) {
        submitData.append('attachment', attachment);
      }

      await noticeService.createNotice(submitData);

      setMessageType('success');
      setMessageText('Notice posted successfully ✓');
      
      setNoticeFormData({
        title: '',
        content: '',
        type: 'global',
        series: '',
        course: '',
        attachment: ''
      });
      setAttachment(null);
      
      const fileInput = document.getElementById('noticeAttachment') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      await loadNotices();
      toast.success('Notice posted successfully');
    } catch (error: any) {
      console.error('Failed to create notice:', error);
      setMessageType('error');
      const errorMsg = error.response?.data?.message || error.response?.data?.error || 'Failed to post notice';
      setMessageText(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleDeleteNotice = async (noticeId: string): Promise<void> => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;

    try {
      await noticeService.deleteNotice(noticeId);
      toast.success('Notice deleted successfully');
      await loadNotices();
    } catch (error) {
      console.error('Failed to delete notice:', error);
      toast.error('Failed to delete notice');
    }
  };

  const handleCourseClick = async (course: Course) => {
    setSelectedCourse(course);
    setCourseMaterials([]);
    setCourseStudents([]);
    
    try {
      // Fetch course materials
      try {
        const materialsRes = await courseService.getCourseMaterials(course._id);
        setCourseMaterials(materialsRes.data?.data || []);
      } catch (err) {
        console.log('Materials endpoint not available yet');
      }

      // Fetch enrolled students
      try {
        const studentsRes = await courseService.getCourseStudents(course._id);
        setCourseStudents(studentsRes.data?.data || []);
      } catch (err) {
        console.log('Students endpoint not available yet');
      }
    } catch (error) {
      console.error('Error loading course details:', error);
    }
  };

  const handleMaterialFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setMaterialFile(files[0]);
    }
  };

  const handleUploadMaterial = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!materialFile || !selectedCourse) {
      setMaterialMessageType('error');
      setMaterialMessage('Please select a file to upload');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('file', materialFile);
      formData.append('courseId', selectedCourse._id);

      const response = await courseService.uploadCourseMaterial(formData);
      console.log('Upload response:', response);
      
      setMaterialMessageType('success');
      setMaterialMessage('Material uploaded successfully ✓');
      setMaterialFile(null);
      
      const fileInput = document.getElementById('materialFile') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      // Wait a moment then reload materials
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const materialsRes = await courseService.getCourseMaterials(selectedCourse._id);
      console.log('Materials response:', materialsRes);
      
      const materials = materialsRes.data?.data || materialsRes.data || [];
      setCourseMaterials(Array.isArray(materials) ? materials : []);
      
      toast.success('Material uploaded successfully');
    } catch (error: any) {
      console.error('Failed to upload material:', error);
      setMaterialMessageType('error');
      const errorMsg = error.response?.data?.message || error.message || 'Failed to upload material';
      setMaterialMessage(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleDeleteMaterial = async (materialId: string) => {
    if (!window.confirm('Are you sure you want to delete this material?')) return;

    try {
      await courseService.deleteCourseMaterial(materialId);
      toast.success('Material deleted successfully');
      
      if (selectedCourse) {
        const materialsRes = await courseService.getCourseMaterials(selectedCourse._id);
        setCourseMaterials(materialsRes.data?.data || []);
      }
    } catch (error) {
      console.error('Failed to delete material:', error);
      toast.error('Failed to delete material');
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
        className={`tab-button ${activeTab === 'notices' ? 'active' : ''}`}
        onClick={() => setActiveTab('notices')}
      >
        Notices
      </button>
    </div>
  );

  const DashboardTab = () => (
    <div className="dashboard-stats">
      <h2>Welcome to Teacher Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>📚 Courses</h3>
          <p className="stat-number">{courses.length}</p>
          <p className="stat-label">Assigned Courses</p>
        </div>
        <div className="stat-card">
          <h3>📢 Notices</h3>
          <p className="stat-number">{notices.length}</p>
          <p className="stat-label">Published Notices</p>
        </div>
      </div>
    </div>
  );

  const CoursesTab = () => (
    <div className="courses-section">
      <h2>My Assigned Courses</h2>

      {loading ? (
        <p>Loading courses...</p>
      ) : courses.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
          No courses assigned yet. Please contact your administrator.
        </p>
      ) : (
        <div className="courses-grid">
          {courses.map((course) => (
            <div 
              key={course._id} 
              className="course-card" 
              onClick={() => handleCourseClick(course)}
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '2rem',
                borderRadius: '12px',
                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
              }}
            >
              <div style={{ marginBottom: '1rem' }}>
                <span style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  fontSize: '0.9rem',
                  fontWeight: '600'
                }}>
                  {course.courseCode}
                </span>
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem', color: 'white' }}>{course.name}</h3>
              <p style={{ opacity: 0.9, marginBottom: '1rem' }}>{course.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                <span>Credits: {course.credits}</span>
                <span>{course.type}</span>
              </div>
              <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '6px', fontSize: '0.9rem' }}>
                Click to manage materials & view students
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Course Details Modal */}
      {selectedCourse && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={() => setSelectedCourse(null)}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            maxWidth: '900px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
          }} onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '2rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h2 style={{ margin: '0 0 0.5rem 0' }}>{selectedCourse.name}</h2>
                <p style={{ margin: 0, opacity: 0.9 }}>{selectedCourse.courseCode} • {selectedCourse.credits} Credits</p>
              </div>
              <button
                onClick={() => setSelectedCourse(null)}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  color: 'white',
                  fontSize: '2rem',
                  cursor: 'pointer',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '2rem' }}>
              {/* Description */}
              <div style={{ marginBottom: '2rem' }}>
                <h3>Course Description</h3>
                <p style={{ color: '#374151', lineHeight: '1.6' }}>{selectedCourse.description}</p>
              </div>

              {/* Upload Materials Section */}
              <div style={{
                background: '#f9fafb',
                padding: '1.5rem',
                borderRadius: '12px',
                marginBottom: '2rem',
                border: '2px solid #e5e7eb'
              }}>
                <h3 style={{ marginTop: 0 }}>📚 Upload Course Materials</h3>
                <form onSubmit={handleUploadMaterial}>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1f2937' }}>
                      Select File (PDF, PPTX, DOCX, ZIP)
                    </label>
                    <input
                      type="file"
                      id="materialFile"
                      accept=".pdf,.pptx,.docx,.zip"
                      onChange={handleMaterialFileChange}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '1rem'
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                      type="submit"
                      style={{
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}
                    >
                      <i className="fas fa-upload" style={{ marginRight: '0.5rem' }}></i>
                      Upload Material
                    </button>
                    <button
                      type="reset"
                      onClick={() => {
                        setMaterialFile(null);
                        const fileInput = document.getElementById('materialFile') as HTMLInputElement;
                        if (fileInput) fileInput.value = '';
                        setMaterialMessage('');
                      }}
                      style={{
                        background: '#f3f4f6',
                        color: '#374151',
                        border: '2px solid #e5e7eb',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}
                    >
                      Clear
                    </button>
                  </div>
                </form>
                {materialMessage && (
                  <div style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    borderRadius: '8px',
                    background: materialMessageType === 'success' ? '#dcfce7' : '#fee2e2',
                    color: materialMessageType === 'success' ? '#166534' : '#991b1b'
                  }}>
                    {materialMessage}
                  </div>
                )}
              </div>

              {/* Materials List */}
              <div style={{ marginBottom: '2rem' }}>
                <h3>Uploaded Materials</h3>
                {courseMaterials.length === 0 ? (
                  <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>
                    No materials uploaded yet
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {courseMaterials.map((material: any) => (
                      <div key={material._id} style={{
                        background: '#f3f4f6',
                        padding: '1rem',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div style={{ flex: 1 }}>
                          <p style={{ margin: '0 0 0.5rem 0', fontWeight: '600', color: '#1f2937' }}>
                            <i className="fas fa-file" style={{ marginRight: '0.5rem' }}></i>
                            {material.fileName}
                          </p>
                          <p style={{ margin: 0, fontSize: '0.9rem', color: '#6b7280' }}>
                            Uploaded: {new Date(material.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <a
                            href={material.fileUrl.startsWith('http') ? material.fileUrl : `http://localhost:5000${material.fileUrl}`}
                            download
                            style={{
                              background: '#3b82f6',
                              color: 'white',
                              border: 'none',
                              padding: '0.5rem 1rem',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              textDecoration: 'none',
                              fontSize: '0.9rem'
                            }}
                          >
                            <i className="fas fa-download"></i> Download
                          </a>
                          <button
                            onClick={() => handleDeleteMaterial(material._id)}
                            style={{
                              background: '#ef4444',
                              color: 'white',
                              border: 'none',
                              padding: '0.5rem 1rem',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '0.9rem'
                            }}
                          >
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const NoticesTab = () => (
    <div className="container">
      <div className="dashboard-header">
        <h2>Notices Management 📢</h2>
        <p>Create, edit, and manage system announcements</p>
      </div>

      {/* Create Notice Form */}
      <div className="section-container">
        <div className="section-title">
          <i className="fas fa-plus-circle"></i> Create New Notice
        </div>

        <form onSubmit={handleNoticeSubmit} encType="multipart/form-data" className="form-grid">
          <div className="form-row">
            <div>
              <label className="form-label">
                <i className="fas fa-tag"></i>
                Notice Type <span className="form-label-required">*</span>
              </label>
              <select
                value={noticeFormData.type}
                onChange={(e) => setNoticeFormData({ ...noticeFormData, type: e.target.value })}
                className="form-input"
                required
              >
                <option value="global">🌍 Global</option>
                <option value="series">📚 Series Specific</option>
              </select>
            </div>

            <div>
              <label className="form-label">
                <i className="fas fa-users"></i>
                Target Series <span className="form-label-required">*</span>
              </label>
              <select
                value={noticeFormData.series}
                onChange={(e) => setNoticeFormData({ ...noticeFormData, series: e.target.value })}
                className="form-input"
              >
                <option value="">Select Series</option>
                <option value="global">🌍 Global (All Students)</option>
                {series.map((s) => (
                  <option key={s._id} value={s._id || s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">
                <i className="fas fa-book"></i>
                Course (Optional)
              </label>
              <select
                value={noticeFormData.course}
                onChange={(e) => setNoticeFormData({ ...noticeFormData, course: e.target.value })}
                className="form-input"
              >
                <option value="">Select Course (Optional)</option>
                <option value="">-- No Specific Course --</option>
                {courseOptions.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.courseCode} - {course.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">
              <i className="fas fa-heading"></i>
              Notice Title <span className="form-label-required">*</span>
            </label>
            <input
              type="text"
              placeholder="Enter a clear and descriptive notice title..."
              value={noticeFormData.title}
              onChange={(e) => setNoticeFormData({ ...noticeFormData, title: e.target.value })}
              className="form-input"
              required
            />
          </div>

          <div>
            <label className="form-label">
              <i className="fas fa-align-left"></i>
              Content <span className="form-label-required">*</span>
            </label>
            <textarea
              placeholder="Write your detailed notice content here..."
              value={noticeFormData.content}
              onChange={(e) => setNoticeFormData({ ...noticeFormData, content: e.target.value })}
              className="form-textarea"
              required
            />
            <small className="form-help-text">
              Tip: Be clear and concise for better understanding.
            </small>
          </div>

          <div>
            <label className="form-label">
              <i className="fas fa-paperclip"></i>
              Attach File (Optional)
            </label>
            <input
              type="file"
              id="noticeAttachment"
              accept=".pdf,.jpg,.jpeg,.png,.pptx,.docx,.zip"
              onChange={handleFileChange}
              className="form-input"
            />
            <small className="form-help-text form-help-text-lg">
              <i className="fas fa-info-circle"></i> Supported formats: PDF, Images (JPG, PNG), PowerPoint, Word Documents, ZIP files
            </small>
          </div>

          <div className="notice-button-row">
            <button type="submit" className="btn-primary-gradient">
              <i className="fas fa-paper-plane"></i>
              Post Notice
            </button>
            <button
              type="reset"
              className="btn-secondary-light"
              onClick={() => {
                setNoticeFormData({ title: '', content: '', type: 'global', series: '', course: '', attachment: '' });
                setAttachment(null);
                const fileInput = document.getElementById('noticeAttachment') as HTMLInputElement;
                if (fileInput) fileInput.value = '';
                setMessageText('');
              }}
            >
              <i className="fas fa-redo"></i>
              Clear Form
            </button>
          </div>
        </form>

        <div className={messageType === 'success' ? 'message-success' : 'message-error'}>
          {messageText}
        </div>
      </div>

      {/* Notices List */}
      <div className="section-container">
        <div className="section-title">
          <i className="fas fa-list"></i> My Notices
        </div>

        <div className="notice-list-container">
          {notices.length === 0 ? (
            <div className="empty-state-notices">
              <i className="fas fa-inbox empty-state-icon"></i>
              <p>No notices yet. Create your first notice to get started!</p>
            </div>
          ) : (
            notices.map((notice) => (
              <div key={notice._id} className="notice-card">
                <div className="notice-card-header">
                  <div>
                    <h3 className="notice-card-title">{notice.title}</h3>
                    <div className="notice-card-meta">
                      <span>📌 Target: <strong>{Array.isArray(notice.targetSeries) ? notice.targetSeries.join(', ') : notice.targetSeries === 'global' ? '🌍 Global' : `${notice.targetSeries}`}</strong></span>
                      {notice.courseId && <span> | 📚 Course: <strong>{notice.courseId?.courseCode}</strong></span>}
                      <span> | 📅 {new Date(notice.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteNotice(notice._id)}
                    className="btn-danger-sm"
                  >
                    <i className="fas fa-trash"></i>
                    Delete
                  </button>
                </div>

                <p className="notice-card-description">
                  {notice.content || notice.description}
                </p>

                {notice.attachments && notice.attachments.length > 0 && (
                  <div className="notice-card-attachment">
                    {notice.attachments.map((attachment: any, index: number) => (
                      <a
                        key={index}
                        href={attachment.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="attachment-link"
                      >
                        <i className="fas fa-download"></i>
                        {attachment.fileName}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="admin-dashboard">
      <h1>Teacher Dashboard</h1>

      <TabNavigation />

      <div className="content">
        {activeTab === 'dashboard' && <DashboardTab />}
        {activeTab === 'courses' && <CoursesTab />}
        {activeTab === 'notices' && <NoticesTab />}
      </div>
    </div>
  );
};

export default TeacherDashboard;
