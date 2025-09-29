import { v4 as uuidv4 } from 'uuid';
import { User } from '@/store/auth';

export interface Skill {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface StudentProfile {
  id: string;
  userId: string;
  personalDetails: {
    phone: string;
    dateOfBirth: string;
    address: string;
    linkedin?: string;
    github?: string;
  };
  education: {
    degree: string;
    branch: string;
    semester: number;
    cgpa: number;
    year: number;
  };
  skills: Skill[];
  resume?: {
    filename: string;
    url: string;
    uploadedAt: Date;
  };
  isProfileComplete: boolean;
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  description: string;
  requirements: string[];
  skills: string[];
  type: 'internship' | 'placement';
  location: string;
  mode: 'remote' | 'onsite' | 'hybrid';
  stipend?: number;
  salary?: number;
  deadline: Date;
  postedBy: string;
  postedAt: Date;
  department: string;
  conversionPossible?: boolean;
}

export interface Application {
  id: string;
  studentId: string;
  jobId: string;
  status: 'applied' | 'shortlisted' | 'interview_scheduled' | 'interview_completed' | 'offered' | 'rejected';
  appliedAt: Date;
  matchScore: number;
  mentorApprovalStatus: 'pending' | 'approved' | 'rejected';
  mentorComments?: string;
  interviewSlot?: {
    date: Date;
    time: string;
    mode: 'online' | 'offline';
    link?: string;
  };
}

export interface Interview {
  id: string;
  applicationId: string;
  studentId: string;
  jobId: string;
  scheduledAt: Date;
  duration: number; // minutes
  mode: 'online' | 'offline';
  meetingLink?: string;
  location?: string;
  interviewerName: string;
  interviewerEmail: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export interface Certificate {
  id: string;
  studentId: string;
  applicationId: string;
  type: 'internship' | 'training';
  issuedAt: Date;
  supervisorName: string;
  supervisorRating: number;
  feedback: string;
  companyName: string;
  duration: string;
}

// Mock Users
export const mockUsers: User[] = [
  {
    id: 'admin-1',
    email: 'admin@college.edu',
    name: 'Dr. Placement Officer',
    role: 'admin',
    avatar: '/avatars/admin.jpg',
    isSetupComplete: true,
  },
  {
    id: 'mentor-1',
    email: 'mentor@college.edu',
    name: 'Prof. Academic Mentor',
    role: 'mentor',
    avatar: '/avatars/mentor.jpg',
    isSetupComplete: true,
  },
  {
    id: 'recruiter-1',
    email: 'recruiter@company.com',
    name: 'HR Manager',
    role: 'recruiter',
    avatar: '/avatars/recruiter.jpg',
    isSetupComplete: true,
  },
];

// Generate 30 mock students
export const mockStudents: User[] = Array.from({ length: 30 }, (_, i) => {
  const studentId = `student-${i + 1}`;
  return {
    id: studentId,
    email: `student${i + 1}@college.edu`,
    name: `Student ${i + 1}`,
    role: 'student' as const,
    avatar: `/avatars/student${(i % 10) + 1}.jpg`,
    isSetupComplete: Math.random() > 0.3, // 70% have completed setup
  };
});

// All users combined
export const allMockUsers = [...mockUsers, ...mockStudents];

// Skills pool
const skillsPool = [
  'React', 'JavaScript', 'TypeScript', 'Node.js', 'Python', 'Java', 'C++', 'C#',
  'Angular', 'Vue.js', 'HTML/CSS', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis',
  'AWS', 'Docker', 'Kubernetes', 'Git', 'Linux', 'Machine Learning', 'Data Science',
  'Spring Boot', 'Express.js', 'GraphQL', 'REST APIs', 'Microservices', 'DevOps',
  'Flutter', 'React Native', 'Android', 'iOS', 'Figma', 'Adobe XD', 'UI/UX Design'
];

// Generate mock student profiles
export const mockStudentProfiles: StudentProfile[] = mockStudents.map((student, i) => {
  const numSkills = Math.floor(Math.random() * 8) + 3; // 3-10 skills
  const studentSkills = Array.from({ length: numSkills }, () => {
    const skillName = skillsPool[Math.floor(Math.random() * skillsPool.length)];
    const levels: ('Beginner' | 'Intermediate' | 'Advanced')[] = ['Beginner', 'Intermediate', 'Advanced'];
    return {
      name: skillName,
      level: levels[Math.floor(Math.random() * levels.length)],
    };
  });

  return {
    id: uuidv4(),
    userId: student.id,
    personalDetails: {
      phone: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      dateOfBirth: `${1998 + Math.floor(Math.random() * 5)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      address: `${Math.floor(Math.random() * 999) + 1} College Street, City ${i + 1}`,
      linkedin: Math.random() > 0.4 ? `https://linkedin.com/in/student${i + 1}` : undefined,
      github: Math.random() > 0.3 ? `https://github.com/student${i + 1}` : undefined,
    },
    education: {
      degree: ['B.Tech', 'B.E.', 'BCA', 'MCA'][Math.floor(Math.random() * 4)],
      branch: ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil'][Math.floor(Math.random() * 5)],
      semester: Math.floor(Math.random() * 8) + 1,
      cgpa: Math.round((Math.random() * 4 + 6) * 100) / 100, // 6.0 to 10.0
      year: 2021 + Math.floor(Math.random() * 4),
    },
    skills: studentSkills,
    resume: student.isSetupComplete ? {
      filename: `${student.name.replace(' ', '_')}_Resume.pdf`,
      url: `/resumes/${student.id}.pdf`,
      uploadedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Within last 30 days
    } : undefined,
    isProfileComplete: student.isSetupComplete || false,
  };
});

// Generate 15 mock job postings
export const mockJobPostings: JobPosting[] = Array.from({ length: 15 }, (_, i) => {
  const companies = ['TechCorp', 'DataSystems', 'CloudWorks', 'InnovateLabs', 'FutureTech', 'DevSolutions', 'SmartApps', 'CyberSecure'];
  const jobTitles = [
    'Software Engineer Intern', 'Full Stack Developer', 'Data Analyst', 'Frontend Developer',
    'Backend Developer', 'Mobile App Developer', 'DevOps Engineer', 'UI/UX Designer',
    'Machine Learning Engineer', 'Quality Assurance Engineer', 'Database Administrator',
    'Cybersecurity Analyst', 'Cloud Engineer', 'Product Manager', 'Business Analyst'
  ];
  
  const isInternship = Math.random() > 0.4;
  const company = companies[Math.floor(Math.random() * companies.length)];
  const title = jobTitles[Math.floor(Math.random() * jobTitles.length)];
  
  const requiredSkills = skillsPool
    .sort(() => Math.random() - 0.5)
    .slice(0, Math.floor(Math.random() * 6) + 3); // 3-8 skills

  return {
    id: uuidv4(),
    title,
    company,
    description: `Join ${company} as a ${title} and work on cutting-edge projects. This is an excellent opportunity to grow your skills and contribute to innovative solutions.`,
    requirements: [
      'Strong problem-solving skills',
      'Good communication skills',
      'Team player with collaborative mindset',
      'Willingness to learn new technologies',
      `Experience with ${requiredSkills.slice(0, 2).join(' and ')}`
    ],
    skills: requiredSkills,
    type: isInternship ? 'internship' : 'placement',
    location: ['Bangalore', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune'][Math.floor(Math.random() * 6)],
    mode: ['remote', 'onsite', 'hybrid'][Math.floor(Math.random() * 3)] as 'remote' | 'onsite' | 'hybrid',
    stipend: isInternship ? Math.floor(Math.random() * 25000) + 10000 : undefined, // 10k-35k for internships
    salary: !isInternship ? Math.floor(Math.random() * 800000) + 400000 : undefined, // 4-12 LPA for placements
    deadline: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000), // Next 30 days
    postedBy: 'admin-1',
    postedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Last 7 days
    department: ['Computer Science', 'Information Technology', 'Electronics'][Math.floor(Math.random() * 3)],
    conversionPossible: isInternship ? Math.random() > 0.3 : undefined,
  };
});

// Generate mock applications
export const mockApplications: Application[] = [];
const applicationStatuses: Application['status'][] = ['applied', 'shortlisted', 'interview_scheduled', 'interview_completed', 'offered', 'rejected'];

mockStudents.forEach((student) => {
  const numApplications = Math.floor(Math.random() * 5) + 1; // 1-5 applications per student
  const appliedJobs = mockJobPostings
    .sort(() => Math.random() - 0.5)
    .slice(0, numApplications);

  appliedJobs.forEach((job) => {
    const studentProfile = mockStudentProfiles.find(p => p.userId === student.id);
    if (!studentProfile || !studentProfile.isProfileComplete) return;

    // Calculate match score based on skill overlap
    const studentSkills = studentProfile.skills.map(s => s.name.toLowerCase());
    const jobSkills = job.skills.map(s => s.toLowerCase());
    const matchingSkills = studentSkills.filter(skill => 
      jobSkills.some(jobSkill => jobSkill.includes(skill) || skill.includes(jobSkill))
    );
    const matchScore = Math.min(95, Math.max(30, (matchingSkills.length / Math.max(jobSkills.length, 1)) * 100 + Math.random() * 20));

    mockApplications.push({
      id: uuidv4(),
      studentId: student.id,
      jobId: job.id,
      status: applicationStatuses[Math.floor(Math.random() * applicationStatuses.length)],
      appliedAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000), // Last 14 days
      matchScore: Math.round(matchScore),
      mentorApprovalStatus: Math.random() > 0.3 ? 'approved' : Math.random() > 0.5 ? 'pending' : 'rejected',
      mentorComments: Math.random() > 0.5 ? 'Good fit for the role. Recommend proceeding.' : undefined,
    });
  });
});

// Generate mock interviews
export const mockInterviews: Interview[] = mockApplications
  .filter(app => ['interview_scheduled', 'interview_completed'].includes(app.status))
  .map(app => {
    const job = mockJobPostings.find(j => j.id === app.jobId)!;
    return {
      id: uuidv4(),
      applicationId: app.id,
      studentId: app.studentId,
      jobId: app.jobId,
      scheduledAt: new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000), // Next 14 days
      duration: [30, 45, 60, 90][Math.floor(Math.random() * 4)],
      mode: Math.random() > 0.5 ? 'online' : 'offline',
      meetingLink: Math.random() > 0.5 ? 'https://meet.google.com/abc-defg-hij' : undefined,
      location: Math.random() > 0.5 ? `${job.company} Office, Conference Room ${Math.floor(Math.random() * 10) + 1}` : undefined,
      interviewerName: ['John Smith', 'Sarah Wilson', 'Mike Johnson', 'Emily Davis'][Math.floor(Math.random() * 4)],
      interviewerEmail: 'interviewer@company.com',
      status: app.status === 'interview_completed' ? 'completed' : 'scheduled',
    };
  });

// Mock demo credentials
export const demoCredentials = {
  student: { email: 'student1@college.edu', password: 'demo123' },
  admin: { email: 'admin@college.edu', password: 'demo123' },
  mentor: { email: 'mentor@college.edu', password: 'demo123' },
  recruiter: { email: 'recruiter@company.com', password: 'demo123' },
};