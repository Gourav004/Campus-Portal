import { 
  allMockUsers, 
  mockStudentProfiles, 
  mockJobPostings, 
  mockApplications, 
  mockInterviews,
  demoCredentials,
  type JobPosting,
  type Application,
  type StudentProfile,
  type Interview
} from './mock-data';
import { User } from '@/store/auth';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock authentication
export const authAPI = {
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    await delay(500);
    
    // Check demo credentials
    const credentialEntry = Object.entries(demoCredentials).find(([_, creds]) => 
      creds.email === email && creds.password === password
    );
    
    if (!credentialEntry) {
      throw new Error('Invalid credentials');
    }
    
    const user = allMockUsers.find(u => u.email === email);
    if (!user) {
      throw new Error('User not found');
    }
    
    return {
      user,
      token: `mock-token-${user.id}-${Date.now()}`,
    };
  },

  async register(userData: Partial<User>): Promise<{ user: User; token: string }> {
    await delay(500);
    
    const newUser: User = {
      id: `user-${Date.now()}`,
      email: userData.email!,
      name: userData.name!,
      role: userData.role || 'student',
      isSetupComplete: false,
    };
    
    return {
      user: newUser,
      token: `mock-token-${newUser.id}-${Date.now()}`,
    };
  },

  async validateToken(token: string): Promise<User> {
    await delay(200);
    
    // Extract user ID from token (mock implementation)
    const userId = token.split('-')[2];
    const user = allMockUsers.find(u => u.id === userId);
    
    if (!user) {
      throw new Error('Invalid token');
    }
    
    return user;
  },
};

// Jobs API
export const jobsAPI = {
  async getJobs(filters?: {
    type?: string;
    location?: string;
    skills?: string[];
    search?: string;
  }): Promise<JobPosting[]> {
    await delay(300);
    
    let jobs = [...mockJobPostings];
    
    if (filters?.type) {
      jobs = jobs.filter(job => job.type === filters.type);
    }
    
    if (filters?.location) {
      jobs = jobs.filter(job => job.location.toLowerCase().includes(filters.location!.toLowerCase()));
    }
    
    if (filters?.skills && filters.skills.length > 0) {
      jobs = jobs.filter(job => 
        filters.skills!.some(skill => 
          job.skills.some(jobSkill => 
            jobSkill.toLowerCase().includes(skill.toLowerCase())
          )
        )
      );
    }
    
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      jobs = jobs.filter(job => 
        job.title.toLowerCase().includes(searchTerm) ||
        job.company.toLowerCase().includes(searchTerm) ||
        job.description.toLowerCase().includes(searchTerm)
      );
    }
    
    return jobs.sort((a, b) => b.postedAt.getTime() - a.postedAt.getTime());
  },

  async getJobById(id: string): Promise<JobPosting | null> {
    await delay(200);
    return mockJobPostings.find(job => job.id === id) || null;
  },

  async createJob(jobData: Omit<JobPosting, 'id' | 'postedAt'>): Promise<JobPosting> {
    await delay(500);
    
    const newJob: JobPosting = {
      ...jobData,
      id: `job-${Date.now()}`,
      postedAt: new Date(),
    };
    
    mockJobPostings.unshift(newJob);
    return newJob;
  },

  async getRecommendedJobs(studentId: string): Promise<(JobPosting & { matchScore: number })[]> {
    await delay(400);
    
    const studentProfile = mockStudentProfiles.find(p => p.userId === studentId);
    if (!studentProfile) return [];
    
    const studentSkills = studentProfile.skills.map(s => s.name.toLowerCase());
    
    return mockJobPostings
      .map(job => {
        const jobSkills = job.skills.map(s => s.toLowerCase());
        const matchingSkills = studentSkills.filter(skill => 
          jobSkills.some(jobSkill => jobSkill.includes(skill) || skill.includes(jobSkill))
        );
        const matchScore = Math.min(95, Math.max(20, (matchingSkills.length / Math.max(jobSkills.length, 1)) * 100 + Math.random() * 15));
        
        return {
          ...job,
          matchScore: Math.round(matchScore),
        };
      })
      .filter(job => job.matchScore >= 30)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);
  },
};

// Applications API
export const applicationsAPI = {
  async getApplications(filters?: {
    studentId?: string;
    jobId?: string;
    status?: string;
  }): Promise<Application[]> {
    await delay(300);
    
    let applications = [...mockApplications];
    
    if (filters?.studentId) {
      applications = applications.filter(app => app.studentId === filters.studentId);
    }
    
    if (filters?.jobId) {
      applications = applications.filter(app => app.jobId === filters.jobId);
    }
    
    if (filters?.status) {
      applications = applications.filter(app => app.status === filters.status);
    }
    
    return applications.sort((a, b) => b.appliedAt.getTime() - a.appliedAt.getTime());
  },

  async createApplication(applicationData: {
    studentId: string;
    jobId: string;
  }): Promise<Application> {
    await delay(500);
    
    // Check if application already exists
    const existingApp = mockApplications.find(app => 
      app.studentId === applicationData.studentId && app.jobId === applicationData.jobId
    );
    
    if (existingApp) {
      throw new Error('Already applied to this job');
    }
    
    // Calculate match score
    const studentProfile = mockStudentProfiles.find(p => p.userId === applicationData.studentId);
    const job = mockJobPostings.find(j => j.id === applicationData.jobId);
    
    let matchScore = 50; // Default
    if (studentProfile && job) {
      const studentSkills = studentProfile.skills.map(s => s.name.toLowerCase());
      const jobSkills = job.skills.map(s => s.toLowerCase());
      const matchingSkills = studentSkills.filter(skill => 
        jobSkills.some(jobSkill => jobSkill.includes(skill) || skill.includes(jobSkill))
      );
      matchScore = Math.min(95, Math.max(30, (matchingSkills.length / Math.max(jobSkills.length, 1)) * 100));
    }
    
    const newApplication: Application = {
      id: `app-${Date.now()}`,
      studentId: applicationData.studentId,
      jobId: applicationData.jobId,
      status: 'applied',
      appliedAt: new Date(),
      matchScore: Math.round(matchScore),
      mentorApprovalStatus: 'pending',
    };
    
    mockApplications.push(newApplication);
    return newApplication;
  },

  async updateApplicationStatus(
    applicationId: string, 
    status: Application['status'], 
    updates?: Partial<Application>
  ): Promise<Application> {
    await delay(300);
    
    const appIndex = mockApplications.findIndex(app => app.id === applicationId);
    if (appIndex === -1) {
      throw new Error('Application not found');
    }
    
    mockApplications[appIndex] = {
      ...mockApplications[appIndex],
      status,
      ...updates,
    };
    
    return mockApplications[appIndex];
  },
};

// Students API
export const studentsAPI = {
  async getStudentProfile(userId: string): Promise<StudentProfile | null> {
    await delay(200);
    return mockStudentProfiles.find(profile => profile.userId === userId) || null;
  },

  async updateStudentProfile(userId: string, updates: Partial<StudentProfile>): Promise<StudentProfile> {
    await delay(400);
    
    const profileIndex = mockStudentProfiles.findIndex(profile => profile.userId === userId);
    if (profileIndex === -1) {
      // Create new profile
      const newProfile: StudentProfile = {
        id: `profile-${Date.now()}`,
        userId,
        personalDetails: {
          phone: '',
          dateOfBirth: '',
          address: '',
        },
        education: {
          degree: '',
          branch: '',
          semester: 1,
          cgpa: 0,
          year: new Date().getFullYear(),
        },
        skills: [],
        isProfileComplete: false,
        ...updates,
      };
      
      mockStudentProfiles.push(newProfile);
      return newProfile;
    }
    
    mockStudentProfiles[profileIndex] = {
      ...mockStudentProfiles[profileIndex],
      ...updates,
    };
    
    return mockStudentProfiles[profileIndex];
  },

  async getAllStudents(): Promise<(User & { profile?: StudentProfile })[]> {
    await delay(300);
    
    return allMockUsers
      .filter(user => user.role === 'student')
      .map(student => ({
        ...student,
        profile: mockStudentProfiles.find(p => p.userId === student.id),
      }));
  },
};

// Analytics API
export const analyticsAPI = {
  async getDashboardStats(role: string): Promise<any> {
    await delay(400);
    
    const totalStudents = allMockUsers.filter(u => u.role === 'student').length;
    const placedStudents = mockApplications.filter(app => app.status === 'offered').length;
    const activeJobs = mockJobPostings.filter(job => job.deadline > new Date()).length;
    const pendingInterviews = mockInterviews.filter(interview => interview.status === 'scheduled').length;
    
    return {
      totalStudents,
      placedStudents,
      unplacedStudents: totalStudents - placedStudents,
      activeJobs,
      pendingInterviews,
      placementRate: Math.round((placedStudents / totalStudents) * 100),
      totalApplications: mockApplications.length,
      interviewsThisWeek: mockInterviews.filter(interview => {
        const weekFromNow = new Date();
        weekFromNow.setDate(weekFromNow.getDate() + 7);
        return interview.scheduledAt <= weekFromNow && interview.scheduledAt >= new Date();
      }).length,
    };
  },
};

// Interviews API
export const interviewsAPI = {
  async getInterviews(filters?: {
    studentId?: string;
    status?: string;
    dateRange?: { start: Date; end: Date };
  }): Promise<Interview[]> {
    await delay(300);
    
    let interviews = [...mockInterviews];
    
    if (filters?.studentId) {
      interviews = interviews.filter(interview => interview.studentId === filters.studentId);
    }
    
    if (filters?.status) {
      interviews = interviews.filter(interview => interview.status === filters.status);
    }
    
    if (filters?.dateRange) {
      interviews = interviews.filter(interview => 
        interview.scheduledAt >= filters.dateRange!.start && 
        interview.scheduledAt <= filters.dateRange!.end
      );
    }
    
    return interviews.sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  },

  async scheduleInterview(data: {
    applicationId: string;
    scheduledAt: Date;
    duration: number;
    mode: 'online' | 'offline';
    meetingLink?: string;
    location?: string;
    interviewerName: string;
    interviewerEmail: string;
  }): Promise<Interview> {
    await delay(500);
    
    const application = mockApplications.find(app => app.id === data.applicationId);
    if (!application) {
      throw new Error('Application not found');
    }
    
    const newInterview: Interview = {
      id: `interview-${Date.now()}`,
      applicationId: data.applicationId,
      studentId: application.studentId,
      jobId: application.jobId,
      scheduledAt: data.scheduledAt,
      duration: data.duration,
      mode: data.mode,
      meetingLink: data.meetingLink,
      location: data.location,
      interviewerName: data.interviewerName,
      interviewerEmail: data.interviewerEmail,
      status: 'scheduled',
    };
    
    mockInterviews.push(newInterview);
    
    // Update application status
    const appIndex = mockApplications.findIndex(app => app.id === data.applicationId);
    if (appIndex !== -1) {
      mockApplications[appIndex].status = 'interview_scheduled';
    }
    
    return newInterview;
  },
};