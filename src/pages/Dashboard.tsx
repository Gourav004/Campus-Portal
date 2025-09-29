import { useEffect, useState } from 'react';
import { 
  Users, 
  Briefcase, 
  Calendar, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  FileText,
  Award
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { StatsCard } from '@/components/dashboard/stats-card';
import { useAuthStore } from '@/store/auth';
import { analyticsAPI, jobsAPI, applicationsAPI } from '@/lib/api';
import { useNavigate } from 'react-router-dom';

interface DashboardStats {
  totalStudents: number;
  placedStudents: number;
  unplacedStudents: number;
  activeJobs: number;
  pendingInterviews: number;
  placementRate: number;
  totalApplications: number;
  interviewsThisWeek: number;
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentJobs, setRecentJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [user?.role]);

  const loadDashboardData = async () => {
    try {
      const [statsData, jobsData] = await Promise.all([
        analyticsAPI.getDashboardStats(user?.role || ''),
        jobsAPI.getJobs()
      ]);
      
      setStats(statsData);
      setRecentJobs(jobsData.slice(0, 5));
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 space-y-6 p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const renderStudentDashboard = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Applications Sent"
          value={12}
          description="This month"
          icon={<FileText className="h-4 w-4 text-primary" />}
          trend={{ value: 8, isPositive: true }}
        />
        <StatsCard
          title="Interviews Scheduled"
          value={3}
          description="Upcoming"
          icon={<Calendar className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Profile Match"
          value="85%"
          description="Average compatibility"
          icon={<TrendingUp className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Offers Received"
          value={1}
          description="Pending response"
          icon={<Award className="h-4 w-4 text-primary" />}
          trend={{ value: 100, isPositive: true }}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="glass-effect">
          <CardHeader>
            <CardTitle>Recommended Jobs</CardTitle>
            <CardDescription>Based on your skills and preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentJobs.slice(0, 3).map((job) => (
              <div key={job.id} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium">{job.title}</h4>
                  <p className="text-sm text-muted-foreground">{job.company}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="text-xs">
                      {Math.floor(Math.random() * 30) + 70}% match
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {job.type}
                    </Badge>
                  </div>
                </div>
                <Button size="sm" variant="outline">
                  Apply
                </Button>
              </div>
            ))}
            <Button 
              variant="ghost" 
              className="w-full"
              onClick={() => navigate('/jobs')}
            >
              View All Jobs
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-effect">
          <CardHeader>
            <CardTitle>Upcoming Interviews</CardTitle>
            <CardDescription>Your scheduled interviews</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {[
                { company: 'TechCorp', role: 'Software Engineer', date: 'Tomorrow 2:00 PM', mode: 'Online' },
                { company: 'DataSystems', role: 'Data Analyst', date: 'Friday 10:00 AM', mode: 'Office' },
              ].map((interview, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-accent/50 rounded-lg">
                  <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center">
                    <Briefcase className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">{interview.role}</h4>
                    <p className="text-sm text-muted-foreground">{interview.company}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{interview.date}</span>
                      <Badge variant="outline" className="text-xs">{interview.mode}</Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button 
              variant="ghost" 
              className="w-full"
              onClick={() => navigate('/calendar')}
            >
              View Calendar
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderAdminDashboard = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Students"
          value={stats?.totalStudents || 0}
          description="Registered students"
          icon={<Users className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Active Jobs"
          value={stats?.activeJobs || 0}
          description="Currently open"
          icon={<Briefcase className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Placed Students"
          value={stats?.placedStudents || 0}
          description="Successfully placed"
          icon={<CheckCircle className="h-4 w-4 text-primary" />}
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Interviews This Week"
          value={stats?.interviewsThisWeek || 0}
          description="Scheduled interviews"
          icon={<Calendar className="h-4 w-4 text-primary" />}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="glass-effect">
          <CardHeader>
            <CardTitle>Placement Progress</CardTitle>
            <CardDescription>Current academic year progress</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Overall Placement Rate</span>
                <span>{stats?.placementRate || 0}%</span>
              </div>
              <Progress value={stats?.placementRate || 0} className="h-2" />
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-success">{stats?.placedStudents || 0}</div>
                <div className="text-xs text-muted-foreground">Placed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-muted-foreground">{stats?.unplacedStudents || 0}</div>
                <div className="text-xs text-muted-foreground">Unplaced</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-effect">
          <CardHeader>
            <CardTitle>Recent Job Postings</CardTitle>
            <CardDescription>Latest opportunities posted</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentJobs.slice(0, 4).map((job) => (
              <div key={job.id} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium text-sm">{job.title}</h4>
                  <p className="text-sm text-muted-foreground">{job.company}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-xs">{job.type}</Badge>
                    <Badge variant="secondary" className="text-xs">{job.location}</Badge>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">
                    {job.type === 'internship' ? '₹' + (job.stipend?.toLocaleString() || '0') : '₹' + (job.salary?.toLocaleString() || '0')}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {job.type === 'internship' ? '/month' : '/year'}
                  </div>
                </div>
              </div>
            ))}
            <Button 
              variant="ghost" 
              className="w-full"
              onClick={() => navigate('/jobs')}
            >
              Manage All Jobs
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderMentorDashboard = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Students Assigned"
          value={25}
          description="Under mentorship"
          icon={<Users className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Pending Approvals"
          value={8}
          description="Awaiting review"
          icon={<Clock className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Approved Applications"
          value={42}
          description="This month"
          icon={<CheckCircle className="h-4 w-4 text-primary" />}
          trend={{ value: 15, isPositive: true }}
        />
        <StatsCard
          title="Success Rate"
          value="78%"
          description="Student placement rate"
          icon={<TrendingUp className="h-4 w-4 text-primary" />}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="glass-effect">
          <CardHeader>
            <CardTitle>Pending Approvals</CardTitle>
            <CardDescription>Applications requiring your approval</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { student: 'John Doe', company: 'TechCorp', role: 'Software Engineer', applied: '2 hours ago' },
              { student: 'Jane Smith', company: 'DataSystems', role: 'Data Analyst', applied: '5 hours ago' },
              { student: 'Mike Johnson', company: 'CloudWorks', role: 'DevOps Engineer', applied: '1 day ago' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium text-sm">{item.student}</h4>
                  <p className="text-sm text-muted-foreground">{item.role} at {item.company}</p>
                  <p className="text-xs text-muted-foreground mt-1">{item.applied}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="h-8">
                    Review
                  </Button>
                </div>
              </div>
            ))}
            <Button 
              variant="ghost" 
              className="w-full"
              onClick={() => navigate('/approvals')}
            >
              View All Approvals
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-effect">
          <CardHeader>
            <CardTitle>Student Progress</CardTitle>
            <CardDescription>Your mentees' placement status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {[
                { name: 'Sarah Wilson', status: 'Interview Scheduled', company: 'TechCorp', progress: 75 },
                { name: 'Alex Chen', status: 'Application Sent', company: 'DataSystems', progress: 50 },
                { name: 'Emily Davis', status: 'Offer Received', company: 'InnovateLabs', progress: 100 },
              ].map((student, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-medium text-sm">{student.name}</h4>
                      <p className="text-xs text-muted-foreground">{student.status} - {student.company}</p>
                    </div>
                    <Badge 
                      variant={student.progress === 100 ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {student.progress}%
                    </Badge>
                  </div>
                  <Progress value={student.progress} className="h-1.5" />
                </div>
              ))}
            </div>
            <Button 
              variant="ghost" 
              className="w-full"
              onClick={() => navigate('/students')}
            >
              View All Students
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderRecruiterDashboard = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Active Job Posts"
          value={5}
          description="Currently hiring"
          icon={<Briefcase className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Applications Received"
          value={127}
          description="Total applications"
          icon={<FileText className="h-4 w-4 text-primary" />}
          trend={{ value: 23, isPositive: true }}
        />
        <StatsCard
          title="Interviews Scheduled"
          value={15}
          description="This week"
          icon={<Calendar className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Offers Extended"
          value={8}
          description="Pending acceptance"
          icon={<Award className="h-4 w-4 text-primary" />}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="glass-effect">
          <CardHeader>
            <CardTitle>Top Candidates</CardTitle>
            <CardDescription>Highest matching candidates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { name: 'Alice Johnson', role: 'Software Engineer', match: 95, skills: ['React', 'Node.js'] },
              { name: 'Bob Smith', role: 'Data Analyst', match: 88, skills: ['Python', 'SQL'] },
              { name: 'Carol Davis', role: 'UI/UX Designer', match: 92, skills: ['Figma', 'React'] },
            ].map((candidate, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium text-sm">{candidate.name}</h4>
                  <p className="text-sm text-muted-foreground">{candidate.role}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {candidate.skills.map((skill) => (
                      <Badge key={skill} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-success/10 text-success">
                    {candidate.match}% match
                  </Badge>
                  <div className="mt-1">
                    <Button size="sm" variant="outline" className="h-8">
                      Review
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            <Button 
              variant="ghost" 
              className="w-full"
              onClick={() => navigate('/applications')}
            >
              View All Applications
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-effect">
          <CardHeader>
            <CardTitle>Hiring Pipeline</CardTitle>
            <CardDescription>Current recruitment status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {[
                { stage: 'Applied', count: 127, color: 'bg-muted' },
                { stage: 'Screening', count: 45, color: 'bg-warning/20' },
                { stage: 'Interview', count: 15, color: 'bg-primary/20' },
                { stage: 'Offer', count: 8, color: 'bg-success/20' },
              ].map((stage, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`h-3 w-3 rounded-full ${stage.color}`} />
                    <span className="text-sm font-medium">{stage.stage}</span>
                  </div>
                  <Badge variant="secondary">{stage.count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text">
          Welcome back, {user?.name}
        </h1>
        <p className="text-muted-foreground">
          Here's what's happening in your placement portal today.
        </p>
      </div>

      {user?.role === 'student' && renderStudentDashboard()}
      {user?.role === 'admin' && renderAdminDashboard()}
      {user?.role === 'mentor' && renderMentorDashboard()}
      {user?.role === 'recruiter' && renderRecruiterDashboard()}
    </div>
  );
}