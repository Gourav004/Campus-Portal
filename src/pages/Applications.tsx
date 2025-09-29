import { useState, useEffect } from 'react';
import { FileText, Clock, CheckCircle, XCircle, Calendar, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAuthStore } from '@/store/auth';
import { applicationsAPI, jobsAPI, studentsAPI } from '@/lib/api';
import { Application, JobPosting } from '@/lib/mock-data';
import { toast } from 'sonner';

interface ApplicationWithJob extends Application {
  job?: JobPosting;
  student?: any;
}

export default function Applications() {
  const { user } = useAuthStore();
  const [applications, setApplications] = useState<ApplicationWithJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<ApplicationWithJob | null>(null);

  useEffect(() => {
    loadApplications();
  }, [user?.id]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      
      let applicationsData: Application[] = [];
      
      if (user?.role === 'student') {
        applicationsData = await applicationsAPI.getApplications({ studentId: user.id });
      } else if (user?.role === 'admin' || user?.role === 'recruiter') {
        applicationsData = await applicationsAPI.getApplications();
      }

      // Fetch job details for each application
      const applicationsWithJobs = await Promise.all(
        applicationsData.map(async (app) => {
          const job = await jobsAPI.getJobById(app.jobId);
          let student = null;
          
          if (user?.role !== 'student') {
            const students = await studentsAPI.getAllStudents();
            student = students.find(s => s.id === app.studentId);
          }
          
          return {
            ...app,
            job,
            student,
          };
        })
      );

      setApplications(applicationsWithJobs);
    } catch (error) {
      console.error('Failed to load applications:', error);
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: Application['status']) => {
    switch (status) {
      case 'applied': return 'bg-muted text-muted-foreground';
      case 'shortlisted': return 'bg-primary/10 text-primary';
      case 'interview_scheduled': return 'bg-warning/10 text-warning';
      case 'interview_completed': return 'bg-success/10 text-success';
      case 'offered': return 'bg-success text-success-foreground';
      case 'rejected': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: Application['status']) => {
    switch (status) {
      case 'applied': return <Clock className="h-4 w-4" />;
      case 'shortlisted': return <Eye className="h-4 w-4" />;
      case 'interview_scheduled': return <Calendar className="h-4 w-4" />;
      case 'interview_completed': return <CheckCircle className="h-4 w-4" />;
      case 'offered': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getProgressValue = (status: Application['status']) => {
    switch (status) {
      case 'applied': return 25;
      case 'shortlisted': return 50;
      case 'interview_scheduled': return 75;
      case 'interview_completed': return 85;
      case 'offered': return 100;
      case 'rejected': return 0;
      default: return 0;
    }
  };

  const formatStatus = (status: Application['status']) => {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const getMentorApprovalColor = (status: Application['mentorApprovalStatus']) => {
    switch (status) {
      case 'approved': return 'bg-success/10 text-success';
      case 'rejected': return 'bg-destructive/10 text-destructive';
      default: return 'bg-warning/10 text-warning';
    }
  };

  const filterApplicationsByStatus = (status?: Application['status']) => {
    if (!status) return applications;
    return applications.filter(app => app.status === status);
  };

  const renderApplicationCard = (app: ApplicationWithJob) => (
    <Card key={app.id} className="glass-effect hover:shadow-lg transition-all duration-200">
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">{app.job?.title}</h3>
                <p className="text-muted-foreground">{app.job?.company}</p>
                {user?.role !== 'student' && app.student && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Applied by: {app.student.name}
                  </p>
                )}
              </div>
              
              <div className="text-right space-y-2">
                <Badge className={getStatusColor(app.status)}>
                  {getStatusIcon(app.status)}
                  <span className="ml-1">{formatStatus(app.status)}</span>
                </Badge>
                {app.matchScore && (
                  <div className="text-sm text-muted-foreground">
                    {app.matchScore}% match
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Progress</span>
                <span className="text-sm font-medium">{getProgressValue(app.status)}%</span>
              </div>
              <Progress value={getProgressValue(app.status)} className="h-2" />
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="capitalize">
                {app.job?.type}
              </Badge>
              <Badge variant="secondary">
                {app.job?.location}
              </Badge>
              <Badge className={getMentorApprovalColor(app.mentorApprovalStatus)}>
                Mentor: {app.mentorApprovalStatus}
              </Badge>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-sm text-muted-foreground">
                Applied {app.appliedAt.toLocaleDateString()}
              </div>
              
              <Dialog>
                <DialogTrigger asChild>
                  <Button 
                    variant="outline"
                    onClick={() => setSelectedApplication(app)}
                  >
                    View Details
                  </Button>
                </DialogTrigger>
                
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{selectedApplication?.job?.title}</DialogTitle>
                    <DialogDescription>
                      {selectedApplication?.job?.company} • Application Details
                    </DialogDescription>
                  </DialogHeader>

                  {selectedApplication && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-semibold mb-2">Status</h4>
                          <Badge className={getStatusColor(selectedApplication.status)}>
                            {formatStatus(selectedApplication.status)}
                          </Badge>
                        </div>
                        <div>
                          <h4 className="font-semibold mb-2">Match Score</h4>
                          <div className="text-2xl font-bold text-primary">
                            {selectedApplication.matchScore}%
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">Application Timeline</h4>
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="h-2 w-2 rounded-full bg-primary" />
                            <div>
                              <p className="font-medium">Application Submitted</p>
                              <p className="text-sm text-muted-foreground">
                                {selectedApplication.appliedAt.toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          
                          {selectedApplication.mentorApprovalStatus === 'approved' && (
                            <div className="flex items-center gap-3">
                              <div className="h-2 w-2 rounded-full bg-success" />
                              <div>
                                <p className="font-medium">Mentor Approved</p>
                                <p className="text-sm text-muted-foreground">
                                  {selectedApplication.mentorComments && (
                                    <span>"{selectedApplication.mentorComments}"</span>
                                  )}
                                </p>
                              </div>
                            </div>
                          )}
                          
                          {selectedApplication.status !== 'applied' && (
                            <div className="flex items-center gap-3">
                              <div className="h-2 w-2 rounded-full bg-primary" />
                              <div>
                                <p className="font-medium">{formatStatus(selectedApplication.status)}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">Job Details</h4>
                        <div className="space-y-2">
                          <p><strong>Company:</strong> {selectedApplication.job?.company}</p>
                          <p><strong>Location:</strong> {selectedApplication.job?.location}</p>
                          <p><strong>Type:</strong> {selectedApplication.job?.type}</p>
                          <p><strong>Mode:</strong> {selectedApplication.job?.mode}</p>
                          <div>
                            <strong>Required Skills:</strong>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {selectedApplication.job?.skills.map((skill) => (
                                <Badge key={skill} variant="outline" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {selectedApplication.interviewSlot && (
                        <div className="p-4 bg-success/10 rounded-lg">
                          <h4 className="font-semibold text-success mb-2">Interview Scheduled</h4>
                          <p className="text-sm">
                            <strong>Date:</strong> {selectedApplication.interviewSlot.date.toLocaleDateString()}
                          </p>
                          <p className="text-sm">
                            <strong>Time:</strong> {selectedApplication.interviewSlot.time}
                          </p>
                          <p className="text-sm">
                            <strong>Mode:</strong> {selectedApplication.interviewSlot.mode}
                          </p>
                          {selectedApplication.interviewSlot.link && (
                            <p className="text-sm">
                              <strong>Link:</strong> {selectedApplication.interviewSlot.link}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex-1 space-y-6 p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="grid gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text">
          {user?.role === 'student' ? 'My Applications' : 'Applications Management'}
        </h1>
        <p className="text-muted-foreground">
          {user?.role === 'student' 
            ? 'Track your job application status and progress'
            : 'Manage and review student applications'
          }
        </p>
      </div>

      {applications.length === 0 ? (
        <Card className="glass-effect">
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No applications found</h3>
              <p className="text-muted-foreground">
                {user?.role === 'student' 
                  ? "You haven't applied to any jobs yet. Start exploring opportunities!"
                  : "No applications have been submitted yet."
                }
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="all">All ({applications.length})</TabsTrigger>
            <TabsTrigger value="applied">Applied ({filterApplicationsByStatus('applied').length})</TabsTrigger>
            <TabsTrigger value="shortlisted">Shortlisted ({filterApplicationsByStatus('shortlisted').length})</TabsTrigger>
            <TabsTrigger value="interview_scheduled">Interview ({filterApplicationsByStatus('interview_scheduled').length})</TabsTrigger>
            <TabsTrigger value="offered">Offered ({filterApplicationsByStatus('offered').length})</TabsTrigger>
            <TabsTrigger value="rejected">Rejected ({filterApplicationsByStatus('rejected').length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {applications.map(renderApplicationCard)}
          </TabsContent>

          {['applied', 'shortlisted', 'interview_scheduled', 'offered', 'rejected'].map((status) => (
            <TabsContent key={status} value={status} className="space-y-4">
              {filterApplicationsByStatus(status as Application['status']).map(renderApplicationCard)}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}