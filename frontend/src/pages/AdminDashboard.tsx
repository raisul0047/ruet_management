'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { adminService, courseService, noticeService } from '../services/api';
import type { Series } from '../types/index';

// Teacher Form Component
const TeacherFormComponent: React.FC<{
  onSubmit: (data: any) => void;
  onCancel: () => void;
}> = ({ onSubmit, onCancel }) => {
  const [teacherData, setTeacherData] = useState({
    email: '',
    fullName: '',
    password: '',
    phone: '',
    department: '',
    assignedCourses: []
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit({
      email: teacherData.email,
      fullName: teacherData.fullName,
      phone: teacherData.phone,
      department: teacherData.department,
      assignedCourses: teacherData.assignedCourses
    });
    setTeacherData({
      email: '',
      fullName: '',
      password: '',
      phone: '',
      department: '',
      assignedCourses: []
    });
  };

  return (
    <div className="user-form-wrapper">
      <div className="user-form-header teacher-form-header">
        <h2>Create Teacher Account</h2>
        <p>Quick Setup - Profile details can be completed later</p>
      </div>

      <form onSubmit={handleSubmit} className="user-form">
        <div className="user-form-group teacher-form-group">
          <label>Full Name *</label>
          <input
            type="text"
            value={teacherData.fullName}
            onChange={(e) => setTeacherData({ ...teacherData, fullName: e.target.value })}
            placeholder="Enter your full name"
            required
          />
        </div>

        <div className="user-form-group teacher-form-group">
          <label>Designation *</label>
          <select
            value={teacherData.department}
            onChange={(e) => setTeacherData({ ...teacherData, department: e.target.value })}
            required
          >
            <option value="">Select your designation</option>
            <option value="Lecturer">Lecturer</option>
            <option value="Assistant Professor">Assistant Professor</option>
            <option value="Associate Professor">Associate Professor</option>
            <option value="Professor">Professor</option>
          </select>
        </div>

        <div className="user-form-group teacher-form-group">
          <label>Mobile Number *</label>
          <input
            type="tel"
            value={teacherData.phone}
            onChange={(e) => setTeacherData({ ...teacherData, phone: e.target.value })}
            placeholder="Enter contact number"
            required
          />
        </div>

        <div className="user-form-group teacher-form-group">
          <label>Email Address *</label>
          <input
            type="email"
            value={teacherData.email}
            onChange={(e) => setTeacherData({ ...teacherData, email: e.target.value })}
            placeholder="Enter teacher email"
            required
          />
        </div>

        <div className="user-form-group teacher-form-group">
          <label>Password *</label>
          <input
            type="password"
            value={teacherData.password}
            onChange={(e) => setTeacherData({ ...teacherData, password: e.target.value })}
            placeholder="Enter a secure password"
            required
          />
        </div>

        <div className="user-form-actions teacher-form-actions">
          <button type="submit">Create Teacher Account</button>
          <button type="button" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

// Student Form Component
const StudentFormComponent: React.FC<{
  onSubmit: (data: any) => void;
  onCancel: () => void;
  availableSeries: Series[];
}> = ({ onSubmit, onCancel, availableSeries }) => {
  const [studentData, setStudentData] = useState({
    email: '',
    fullName: '',
    password: '',
    phone: '',
    series: '',
    enrolledCourses: []
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit({
      email: studentData.email,
      fullName: studentData.fullName,
      phone: studentData.phone,
      series: studentData.series,
      enrolledCourses: studentData.enrolledCourses
    });
    setStudentData({
      email: '',
      fullName: '',
      password: '',
      phone: '',
      series: '',
      enrolledCourses: []
    });
  };

  return (
    <div className="user-form-wrapper">
      <div className="user-form-header student-form-header">
        <h2>Create Student Account</h2>
        <p>Quick Setup - Profile details can be completed later</p>
      </div>

      <form onSubmit={handleSubmit} className="user-form">
        <div className="user-form-group student-form-group">
          <label>Full Name *</label>
          <input
            type="text"
            value={studentData.fullName}
            onChange={(e) => setStudentData({ ...studentData, fullName: e.target.value })}
            placeholder="Enter your full name"
            required
          />
        </div>

        <div className="user-form-group student-form-group">
          <label>Roll Number *</label>
          <input
            type="text"
            value={studentData.phone}
            onChange={(e) => setStudentData({ ...studentData, phone: e.target.value })}
            placeholder="e.g., 1901001"
            required
          />
        </div>

        <div className="user-form-group student-form-group">
          <label>Series/Batch *</label>
          <select
            value={studentData.series}
            onChange={(e) => setStudentData({ ...studentData, series: e.target.value })}
            required
          >
            <option value="">Select Series/Batch</option>
            {availableSeries.map((s) => (
              <option key={s._id} value={s.name}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
        </div>

        <div className="user-form-group student-form-group">
          <label>Email Address *</label>
          <input
            type="email"
            value={studentData.email}
            onChange={(e) => setStudentData({ ...studentData, email: e.target.value })}
            placeholder="Enter student email"
            required
          />
        </div>

        <div className="user-form-group student-form-group">
          <label>Password *</label>
          <input
            type="password"
            value={studentData.password}
            onChange={(e) => setStudentData({ ...studentData, password: e.target.value })}
            placeholder="Enter a secure password"
            required
          />
        </div>

        <div className="user-form-actions student-form-actions">
          <button type="submit">Create Student Account</button>
          <button type="button" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [series, setSeries] = useState<Series[]>([]);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [showSeriesForm, setShowSeriesForm] = useState<boolean>(false);
  const [showTeacherForm, setShowTeacherForm] = useState<boolean>(false);
  const [showStudentForm, setShowStudentForm] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    year: '',
    semester: ''
  });

  // ============ Effects ============
  useEffect(() => {
    fetchStats();
    fetchSeries();
  }, []);

  // ============ API Calls ============
  const fetchStats = async (): Promise<void> => {
    try {
      const response = await adminService.getStudentCountByDynamicSeries();
      setStats(response.data.data);
    } catch (error) {
      toast.error('Failed to load statistics');
    }
  };

  const fetchSeries = async (): Promise<void> => {
    try {
      const response = await adminService.getAllSeries();
      setSeries(response.data.data);
    } catch (error) {
      toast.error('Failed to load series');
    }
  };

  // ============ Event Handlers ============
  const handleCreateSeries = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    try {
      await adminService.createSeries(formData);
      toast.success('Series created successfully');
      setFormData({ name: '', code: '', description: '', year: '', semester: '' });
      setShowSeriesForm(false);
      fetchSeries();
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create series');
    }
  };

  const handleDeleteSeries = async (id: string): Promise<void> => {
    if (window.confirm('Are you sure you want to delete this series?')) {
      try {
        await adminService.deleteSeries(id);
        toast.success('Series deleted successfully');
        fetchSeries();
        fetchStats();
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Failed to delete series');
      }
    }
  };

  const handleCreateTeacher = async (teacherData: any): Promise<void> => {
    try {
      await adminService.createTeacher(teacherData);
      toast.success('Teacher account created successfully');
      setShowTeacherForm(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create teacher account');
    }
  };

  const handleCreateStudent = async (studentData: any): Promise<void> => {
    try {
      await adminService.createStudent(studentData);
      toast.success('Student account created successfully');
      setShowStudentForm(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create student account');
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
        className={`tab-button ${activeTab === 'series' ? 'active' : ''}`}
        onClick={() => setActiveTab('series')}
      >
        Series
      </button>
      <button
        className={`tab-button ${activeTab === 'users' ? 'active' : ''}`}
        onClick={() => setActiveTab('users')}
      >
        Users
      </button>
      <button
        className={`tab-button ${activeTab === 'courses' ? 'active' : ''}`}
        onClick={() => setActiveTab('courses')}
      >
        Courses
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
      <h2>Students Stats</h2>
      {stats && Object.keys(stats).length > 0 ? (
        <div className="stats-grid">
          {Object.entries(stats).map(([seriesName, count]) => (
            <div key={seriesName} className="stat-card">
              <h3>{seriesName}</h3>
              <p className="stat-number">{count}</p>
              <p className="stat-label">Students</p>
            </div>
          ))}
        </div>
      ) : (
        <p>No series available. Create series in the Series tab.</p>
      )}
    </div>
  );

  const SeriesFormSection = () => (
    <>
      {!showSeriesForm ? (
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
          <button
            className="btn btn-primary"
            onClick={() => setShowSeriesForm(true)}
            style={{ width: '200px' }}
          >
            + Create New Series
          </button>
        </div>
      ) : (
        <form onSubmit={handleCreateSeries} className="series-form">
          <h3>Create New Series</h3>

          <div className="form-group">
            <label>Series Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., 20 Series"
              required
            />
          </div>

          <div className="form-group">
            <label>Series Code</label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder="e.g., SER20"
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Optional description"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Year</label>
              <select
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
              >
                <option value="">Select Year</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>
            </div>

            <div className="form-group">
              <label>Semester</label>
              <select
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
              >
                <option value="">Select Semester</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-success">
              Create Series
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowSeriesForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </>
  );

  const SeriesTableSection = () => (
    <>
      <h3 style={{ marginTop: '2rem' }}>Existing Series</h3>
      {series.length > 0 ? (
        <table className="series-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Code</th>
              <th>Year</th>
              <th>Semester</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {series.map((s) => (
              <tr key={s._id}>
                <td>{s.name}</td>
                <td>{s.code}</td>
                <td>{s.year || '-'}</td>
                <td>{s.semester || '-'}</td>
                <td>{s.description || '-'}</td>
                <td>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDeleteSeries(s._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No series created yet.</p>
      )}
    </>
  );

  const SeriesTab = () => (
    <div className="series-section">
      <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Series Management</h2>
      <SeriesFormSection />
      <SeriesTableSection />
    </div>
  );

  const UsersTab = () => (
    <div className="users-section">
      <h2 style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '2rem', fontWeight: '700' }}>User Management</h2>
      <p style={{ textAlign: 'center', marginBottom: '2rem', color: '#6b7280', fontSize: '0.95rem' }}>Create and manage teacher and student accounts</p>
      
      <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginBottom: '3rem', flexWrap: 'wrap' }}>
        {!showTeacherForm && (
          <button
            onClick={() => {
              setShowTeacherForm(true);
              setShowStudentForm(false);
            }}
            style={{ 
              width: '220px',
              height: '50px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(245, 158, 11, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(245, 158, 11, 0.3)';
            }}
          >
            👨‍🏫 Create Teacher
          </button>
        )}
        {!showStudentForm && (
          <button
            onClick={() => {
              setShowStudentForm(true);
              setShowTeacherForm(false);
            }}
            style={{ 
              width: '220px',
              height: '50px',
              background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(6, 182, 212, 0.3)',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(6, 182, 212, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(6, 182, 212, 0.3)';
            }}
          >
            👨‍🎓 Create Student
          </button>
        )}
      </div>

      {showTeacherForm && (
        <TeacherFormComponent
          onSubmit={handleCreateTeacher}
          onCancel={() => setShowTeacherForm(false)}
        />
      )}

      {showStudentForm && (
        <StudentFormComponent
          onSubmit={handleCreateStudent}
          onCancel={() => setShowStudentForm(false)}
          availableSeries={series}
        />
      )}

      {!showTeacherForm && !showStudentForm && (
        <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: '1rem', marginTop: '2rem' }}>👆 Click a button above to create a new account</p>
      )}
    </div>
  );

  // Course Assignment Component
  const CourseAssignmentComponent: React.FC = () => {
    const [teachers, setTeachers] = useState<any[]>([]);
    const [courses, setCourses] = useState<any[]>([]);
    const [assignments, setAssignments] = useState<any[]>([]);
    const [courseSuggestions, setCourseSuggestions] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [messageText, setMessageText] = useState('');
    const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const [formData, setFormData] = useState({
      teacher: '',
      courseSearch: '',
      semester: '',
      series: '',
      academicYear: ''
    });

    // Load teachers and courses on mount
    useEffect(() => {
      const loadData = async () => {
        setIsLoading(true);
        await loadTeachers();
        await loadCourses();
        setIsLoading(false);
      };
      loadData();
    }, []);

    // Load assignments when teacher changes
    useEffect(() => {
      if (formData.teacher) {
        loadAssignments(formData.teacher);
      }
    }, [formData.teacher]);

    const loadTeachers = async () => {
      try {
        const response = await adminService.getUsers({ role: 'teacher' });
        console.log('Teachers response:', response);
        
        // Handle nested data structure: response.data.data or response.data
        let teachersData = response.data?.data || response.data || response || [];
        if (!Array.isArray(teachersData)) {
          teachersData = [];
        }
        
        console.log('Teachers loaded:', teachersData);
        setTeachers(teachersData);
        
        if (teachersData.length === 0) {
          console.warn('No teachers found in database');
        }
      } catch (error) {
        console.error('Failed to load teachers:', error);
        setTeachers([]);
        toast.error('Failed to load teachers from database');
      }
    };

    const loadCourses = async () => {
      try {
        const response = await courseService.getCourses();
        console.log('Courses response:', response);
        
        // Handle nested data structure: response.data.data or response.data
        let coursesData = response.data?.data || response.data || response || [];
        if (!Array.isArray(coursesData)) {
          coursesData = [];
        }
        
        console.log('Courses loaded:', coursesData);
        setCourses(coursesData);
        
        if (coursesData.length === 0) {
          console.warn('No courses found in database');
        }
      } catch (error) {
        console.error('Failed to load courses:', error);
        setCourses([]);
        toast.error('Failed to load courses');
      }
    };

    const loadAssignments = async (teacherId: string) => {
      try {
        console.log('Loading assignments for teacher:', teacherId);
        
        // Fetch all courses
        const response = await courseService.getCourses();
        console.log('All courses response:', response);
        
        // Handle nested data structure: response.data.data or response.data
        let allCourses = response.data?.data || response.data || response || [];
        if (!Array.isArray(allCourses)) {
          allCourses = [];
        }
        
        console.log('All courses loaded:', allCourses);
        
        // Filter courses that have this teacher assigned
        const assignedCourses = allCourses.filter((course: any) => {
          const teachers = course.assignedTeachers || [];
          const isAssigned = teachers.some((t: any) => {
            // Check both direct ID and nested _id
            return t === teacherId || t._id === teacherId;
          });
          console.log(`Course ${course.courseCode}: assigned = ${isAssigned}`, teachers);
          return isAssigned;
        });
        
        console.log('Filtered assignments for this teacher:', assignedCourses);
        
        // Transform to assignment format for display
        const transformedAssignments = assignedCourses.map((course: any) => ({
          _id: `${course._id}-${teacherId}`, // Unique ID
          courseId: course,
          teacherId: teacherId,
          semester: course.semester || '',
          series: course.series || '',
          academicYear: course.academicYear || ''
        }));
        
        setAssignments(transformedAssignments);
        console.log('Assignments set to:', transformedAssignments);
      } catch (error) {
        console.error('Failed to load assignments:', error);
        setAssignments([]);
        toast.error('Failed to load course assignments');
      }
    };

    const handleCourseSearch = (value: string) => {
      setFormData({ ...formData, courseSearch: value });
      setSelectedCourseId('');

      if (!value || value.trim().length === 0) {
        setCourseSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      const searchValue = value.toLowerCase().trim();
      
      // Filter courses by courseCode or name (searches from bimika.courses collection)
      const filtered = courses.filter(
        (course) =>
          (course.courseCode && course.courseCode.toLowerCase().includes(searchValue)) ||
          (course.name && course.name.toLowerCase().includes(searchValue))
      );

      console.log('🔍 Searching for:', searchValue);
      console.log('📚 Found courses:', filtered.length, 'matching courses');
      
      setCourseSuggestions(filtered);
      setShowSuggestions(true); // Always show dropdown when searching
    };

    const selectCourse = (courseId: string, courseDisplay: string) => {
      setSelectedCourseId(courseId);
      setFormData({ ...formData, courseSearch: courseDisplay });
      setShowSuggestions(false);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      if (!selectedCourseId) {
        setMessageType('error');
        setMessageText('Course is required - please select a course from suggestions');
        return;
      }

      try {
        console.log('Submitting assignment:', { courseId: selectedCourseId, teacherId: formData.teacher });
        
        const response = await courseService.assignTeacher(selectedCourseId, formData.teacher);
        console.log('Assignment response:', response);

        setMessageType('success');
        setMessageText('Course assigned successfully ✓');
        
        // Clear form
        setFormData({
          teacher: formData.teacher,
          courseSearch: '',
          semester: '',
          series: '',
          academicYear: ''
        });
        setSelectedCourseId('');

        // Reload assignments immediately
        console.log('Reloading assignments after submission...');
        await loadAssignments(formData.teacher);
        
        toast.success('Course assigned successfully');
      } catch (error: any) {
        console.error('Assignment error:', error);
        setMessageType('error');
        const errorMsg = error.response?.data?.message || error.response?.data?.error || 'Failed to assign course';
        setMessageText(errorMsg);
        toast.error(errorMsg);
      }
    };

    const removeAssignment = async (assignmentId: string) => {
      if (!window.confirm('Are you sure you want to remove this assignment?')) return;

      try {
        const assignment = assignments.find(a => a._id === assignmentId);
        if (assignment) {
          console.log('Removing assignment:', { courseId: assignment.courseId._id, teacherId: formData.teacher });
          
          await courseService.removeTeacher(assignment.courseId._id, formData.teacher);
          
          console.log('Assignment removed, reloading...');
          toast.success('Assignment removed successfully');
          
          // Reload assignments
          await loadAssignments(formData.teacher);
        }
      } catch (error) {
        console.error('Failed to remove assignment:', error);
        toast.error('Failed to remove assignment');
      }
    };

    if (isLoading) {
      return (
        <div className="container">
          <div className="dashboard-header">
            <h2>Course Assignments 📋</h2>
            <p>Loading data...</p>
          </div>
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            <div>Loading teachers and courses...</div>
          </div>
        </div>
      );
    }

    return (
      <div className="container">
        <div className="dashboard-header">
          <h2>Course Assignments 📋</h2>
          <p>Assign courses to teachers</p>
        </div>
        <div className="section-container">
          {teachers.length === 0 && (
            <div style={{
              background: '#fef3c7',
              color: '#92400e',
              border: '2px solid #fcd34d',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1.5rem',
              textAlign: 'center'
            }}>
              ⚠️ No teachers found. Please create teachers in the <strong>Users</strong> tab first.
            </div>
          )}

          {teachers.length > 0 && (
            <>
              <div className="section-title">
                <i className="fas fa-tasks"></i> Assign Course to Teacher
              </div>
              <form onSubmit={handleSubmit} className="form-grid">
                <div className="form-row">
                  <select
                    value={formData.teacher}
                    onChange={(e) => setFormData({ ...formData, teacher: e.target.value })}
                    required
                    className="full-width"
                  >
                    <option value="">Select Teacher</option>
                    {teachers.map((teacher) => (
                      <option key={teacher._id} value={teacher._id}>
                        {teacher.fullName || teacher.name || teacher.email}
                      </option>
                    ))}
                  </select>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      placeholder="Type course code (e.g., ETE11) or name to search..."
                      className="full-width"
                      required
                      value={formData.courseSearch}
                      onChange={(e) => handleCourseSearch(e.target.value)}
                      autoComplete="off"
                    />
                    <input type="hidden" value={selectedCourseId} />
                    <ul
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        background: '#ffffff',
                        border: '2px solid #3b82f6',
                        borderRadius: '8px',
                        maxHeight: '300px',
                        overflowY: 'auto',
                        listStyle: 'none',
                        padding: 0,
                        marginTop: '0.5rem',
                        display: showSuggestions ? 'block' : 'none',
                        zIndex: 10,
                        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)',
                      }}
                    >
                      {courseSuggestions.length > 0 ? (
                        courseSuggestions.map((course) => (
                          <li
                            key={course._id}
                            onClick={() => selectCourse(course._id, `${course.courseCode} - ${course.name}`)}
                            style={{
                              padding: '1rem',
                              cursor: 'pointer',
                              borderBottom: '1px solid #e5e7eb',
                              color: '#1f2937',
                              backgroundColor: '#ffffff',
                              transition: 'all 0.2s',
                              fontSize: '0.95rem',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#eff6ff';
                              e.currentTarget.style.borderLeft = '4px solid #3b82f6';
                              e.currentTarget.style.paddingLeft = 'calc(1rem - 4px)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#ffffff';
                              e.currentTarget.style.borderLeft = 'none';
                              e.currentTarget.style.paddingLeft = '1rem';
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <span style={{ 
                                background: '#3b82f6', 
                                color: 'white', 
                                padding: '0.25rem 0.5rem', 
                                borderRadius: '4px',
                                fontWeight: '600',
                                fontSize: '0.85rem',
                                minWidth: '60px',
                                textAlign: 'center'
                              }}>
                                {course.courseCode}
                              </span>
                              <div style={{ flex: 1 }}>
                                <strong>{course.name}</strong>
                                {course.type && <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{course.type}</div>}
                              </div>
                            </div>
                          </li>
                        ))
                      ) : (
                        <li style={{
                          padding: '1rem',
                          textAlign: 'center',
                          color: '#9ca3af',
                          fontSize: '0.9rem'
                        }}>
                          No courses found
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
                <div className="form-row">
                  <input
                    type="number"
                    placeholder="Semester (1-8)"
                    min="1"
                    max="8"
                    required
                    className="full-width"
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                  />
                  <input
                    type="number"
                    placeholder="Series (e.g., 21, 22, 23)"
                    required
                    className="full-width"
                    value={formData.series}
                    onChange={(e) => setFormData({ ...formData, series: e.target.value })}
                  />
                </div>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Academic Year (e.g., 2025-26)"
                    required
                    className="full-width"
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                  />
                </div>
                <div className="form-submit-row">
                  <button type="submit">
                    <i className="fas fa-plus-circle" style={{ marginRight: '0.5rem' }}></i>
                    Assign Course
                  </button>
                </div>
              </form>
              <div style={{ marginTop: '1rem', color: messageType === 'success' ? '#10b981' : '#ef4444' }}>
                {messageText}
              </div>

              <div className="section-title" style={{ marginTop: '2rem' }}>
                <i className="fas fa-list"></i> Course Assignments
              </div>
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}
              >
                {assignments.length === 0 ? (
                  <li className="empty-state">No assignments yet</li>
                ) : (
                  assignments.map((assignment) => (
                    <li
                      key={assignment._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '1rem',
                        background: '#f0f4ff',
                        borderRadius: '8px',
                        border: '2px solid #dbeafe',
                        color: '#1f2937',
                      }}
                    >
                      <div>
                        <strong>{assignment.courseId?.courseCode}</strong> - {assignment.courseId?.name}
                        <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                          Semester {assignment.semester} | Series {assignment.series} | {assignment.academicYear}
                        </div>
                      </div>
                      <button
                        onClick={() => removeAssignment(assignment._id)}
                        style={{
                          background: '#ef4444',
                          color: 'white',
                          border: 'none',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '0.8rem',
                          transition: 'background-color 0.2s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#dc2626')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ef4444')}
                      >
                        Remove
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </>
          )}
        </div>
      </div>
    );
  };

  const CoursesTab = () => (
    <div className="courses-section">
      <CourseAssignmentComponent />
    </div>
  );

  // Notice Management Component
  const NoticesTab: React.FC = () => {
    const [notices, setNotices] = useState<any[]>([]);
    const [series, setSeriesOptions] = useState<any[]>([]);
    const [courses, setCourseOptions] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [messageText, setMessageText] = useState('');
    const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
    const [attachment, setAttachment] = useState<File | null>(null);

    const [formData, setFormData] = useState({
      series: '',
      course: '',
      title: '',
      content: '',
      type: 'global',
      attachment: ''
    });

    // Load data on mount
    useEffect(() => {
      const loadData = async () => {
        setIsLoading(true);
        await loadSeries();
        await loadCourses();
        await loadNotices();
        setIsLoading(false);
      };
      loadData();
    }, []);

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

    const loadNotices = async () => {
      try {
        const response = await noticeService.getNotices();
        let noticesData = response.data?.data || response.data || response || [];
        if (!Array.isArray(noticesData)) {
          noticesData = [];
        }
        console.log('Notices loaded:', noticesData);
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
        setFormData({ ...formData, attachment: files[0].name });
      }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      if (!formData.title.trim()) {
        setMessageType('error');
        setMessageText('Notice title is required');
        return;
      }

      if (!formData.content.trim()) {
        setMessageType('error');
        setMessageText('Notice content is required');
        return;
      }

      if (!formData.type) {
        setMessageType('error');
        setMessageText('Notice type is required');
        return;
      }

      try {
        console.log('Submitting notice:', formData);
        
        const submitData = new FormData();
        submitData.append('title', formData.title);
        submitData.append('content', formData.content);
        submitData.append('type', formData.type);
        submitData.append('targetSeries', formData.series || 'global');
        if (formData.course) {
          submitData.append('courseId', formData.course);
        }
        if (attachment) {
          submitData.append('attachment', attachment);
        }

        const response = await noticeService.createNotice(submitData);
        console.log('Notice created:', response);

        setMessageType('success');
        setMessageText('Notice posted successfully ✓');
        
        // Clear form
        setFormData({
          series: '',
          course: '',
          title: '',
          content: '',
          type: 'global',
          attachment: ''
        });
        setAttachment(null);
        
        // Reset file input
        const fileInput = document.getElementById('noticeAttachment') as HTMLInputElement;
        if (fileInput) fileInput.value = '';

        // Reload notices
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

    const handleDeleteNotice = async (noticeId: string) => {
      if (!window.confirm('Are you sure you want to delete this notice?')) return;

      try {
        console.log('Deleting notice:', noticeId);
        await noticeService.deleteNotice(noticeId);
        toast.success('Notice deleted successfully');
        await loadNotices();
      } catch (error) {
        console.error('Failed to delete notice:', error);
        toast.error('Failed to delete notice');
      }
    };

    if (isLoading) {
      return (
        <div className="container">
          <div className="dashboard-header">
            <h2>Notices Management 📢</h2>
            <p>Create, edit, and manage system announcements</p>
          </div>
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            <div>Loading notices and series...</div>
          </div>
        </div>
      );
    }

    return (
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

          <form onSubmit={handleSubmit} encType="multipart/form-data" className="form-grid">
            <div className="form-row">
              <div>
                <label className="form-label">
                  <i className="fas fa-tag"></i>
                  Notice Type <span className="form-label-required">*</span>
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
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
                  value={formData.series}
                  onChange={(e) => setFormData({ ...formData, series: e.target.value })}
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
                  value={formData.course}
                  onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                  className="form-input"
                >
                  <option value="">Select Course (Optional)</option>
                  <option value="">-- No Specific Course --</option>
                  {courses.map((course) => (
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
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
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
                  setFormData({ series: '', course: '', title: '', content: '', type: 'global', attachment: '' });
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
            <i className="fas fa-list"></i> All System Notices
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
                        <span>📌 Target: <strong>{notice.targetSeries === 'global' ? '🌍 Global' : `${notice.targetSeries}`}</strong></span>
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
                          href={attachment.fileUrl.startsWith('http') ? attachment.fileUrl : `http://localhost:5000${attachment.fileUrl}`}
                          download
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
  };

  // ============ Render ============
  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>

      <TabNavigation />

      <div className="content">
        {activeTab === 'dashboard' && <DashboardTab />}
        {activeTab === 'series' && <SeriesTab />}
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'courses' && <CoursesTab />}
        {activeTab === 'notices' && <NoticesTab />}
      </div>
    </div>
  );
}
