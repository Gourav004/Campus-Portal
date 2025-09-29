import { useState, useEffect } from 'react';
import { Search, Filter, MapPin, Clock, Building, Star, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { useAuthStore } from '@/store/auth';
import { useAppStore } from '@/store/app';
import { jobsAPI, applicationsAPI } from '@/lib/api';
import { JobPosting } from '@/lib/mock-data';
import { toast } from 'sonner';

export default function Jobs() {
  const { user } = useAuthStore();
  const { addNotification } = useAppStore();
  const [jobs, setJobs] = useState<(JobPosting & { matchScore?: number })[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<(JobPosting & { matchScore?: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
  const [applying, setApplying] = useState(false);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showRecommended, setShowRecommended] = useState(user?.role === 'student');

  useEffect(() => {
    loadJobs();
  }, [user?.id, showRecommended]);

  useEffect(() => {
    applyFilters();
  }, [jobs, searchTerm, locationFilter, typeFilter]);

  const loadJobs = async () => {
    try {
      setLoading(true);
      let jobsData;
      
      if (user?.role === 'student' && showRecommended) {
        jobsData = await jobsAPI.getRecommendedJobs(user.id);
      } else {
        jobsData = await jobsAPI.getJobs();
        // Add random match scores for display
        jobsData = jobsData.map(job => ({
          ...job,
          matchScore: Math.floor(Math.random() * 40) + 60 // 60-100%
        }));
      }
      
      setJobs(jobsData);
    } catch (error) {
      console.error('Failed to load jobs:', error);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...jobs];

    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (locationFilter && locationFilter !== 'all') {
      filtered = filtered.filter(job =>
        job.location.toLowerCase().includes(locationFilter.toLowerCase())
      );
    }

    if (typeFilter && typeFilter !== 'all') {
      filtered = filtered.filter(job => job.type === typeFilter);
    }

    setFilteredJobs(filtered);
  };

  const handleApply = async (jobId: string) => {
    if (!user || user.role !== 'student') return;

    try {
      setApplying(true);
      await applicationsAPI.createApplication({
        studentId: user.id,
        jobId: jobId,
      });

      toast.success('Application submitted successfully!');
      addNotification({
        title: 'Application Submitted',
        message: `Your application for ${selectedJob?.title} has been sent for mentor approval.`,
        type: 'success',
        actionUrl: '/applications',
      });

      setSelectedJob(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const formatSalary = (job: JobPosting) => {
    if (job.type === 'internship' && job.stipend) {
      return `₹${job.stipend.toLocaleString()}/month`;
    } else if (job.type === 'placement' && job.salary) {
      return `₹${job.salary.toLocaleString()}/year`;
    }
    return 'Not specified';
  };

  const isDeadlineSoon = (deadline: Date) => {
    const now = new Date();
    const diffTime = deadline.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3;
  };

  if (loading) {
    return (
      <div className="flex-1 space-y-6 p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="h-12 bg-muted rounded"></div>
          <div className="grid gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-48 bg-muted rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Job Opportunities</h1>
          <p className="text-muted-foreground">
            {showRecommended && user?.role === 'student' 
              ? 'Personalized job recommendations based on your profile'
              : 'Browse all available positions'
            }
          </p>
        </div>
        
        {user?.role === 'student' && (
          <Button
            variant={showRecommended ? "default" : "outline"}
            onClick={() => setShowRecommended(!showRecommended)}
            className="flex items-center gap-2"
          >
            <Star className="h-4 w-4" />
            {showRecommended ? 'Recommended' : 'All Jobs'}
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card className="glass-effect">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search jobs, companies, or skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                <SelectItem value="bangalore">Bangalore</SelectItem>
                <SelectItem value="mumbai">Mumbai</SelectItem>
                <SelectItem value="delhi">Delhi</SelectItem>
                <SelectItem value="hyderabad">Hyderabad</SelectItem>
                <SelectItem value="chennai">Chennai</SelectItem>
                <SelectItem value="pune">Pune</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="internship">Internship</SelectItem>
                <SelectItem value="placement">Placement</SelectItem>
              </SelectContent>
            </Select>

            {(searchTerm || locationFilter !== 'all' || typeFilter !== 'all') && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setLocationFilter('all');
                  setTypeFilter('all');
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="space-y-4">
        {filteredJobs.length === 0 ? (
          <Card className="glass-effect">
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your filters or search terms
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredJobs.map((job) => (
              <Card key={job.id} className="job-card-gradient glass-effect hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 border-gradient-subtle group">
                <CardContent className="p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="flex flex-col lg:flex-row gap-4 relative z-10">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-xl font-semibold group-hover:text-primary transition-colors">{job.title}</h3>
                          <div className="flex items-center gap-2 text-muted-foreground mt-1">
                            <Building className="h-4 w-4" />
                            <span>{job.company}</span>
                          </div>
                        </div>
                        
                        {job.matchScore && user?.role === 'student' && (
                          <Badge 
                            className={`
                              transition-all duration-300 border-0 font-semibold
                              ${job.matchScore >= 80 ? 'match-score-high' : 
                                job.matchScore >= 60 ? 'match-score-medium' : 
                                'match-score-low'}
                            `}
                          >
                            <span className="relative z-10">{job.matchScore}% match</span>
                          </Badge>
                        )}
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {job.description}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        <Badge 
                          variant="outline" 
                          className="capitalize bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/30 hover:from-primary/20 hover:to-secondary/20 transition-all"
                        >
                          {job.type}
                        </Badge>
                        <Badge variant="secondary" className="bg-gradient-to-r from-muted to-muted/80">
                          <MapPin className="h-3 w-3 mr-1" />
                          {job.location}
                        </Badge>
                        <Badge variant="secondary" className="bg-gradient-to-r from-accent/20 to-accent/10">
                          {job.mode}
                        </Badge>
                        {isDeadlineSoon(job.deadline) && (
                          <Badge className="bg-gradient-to-r from-red-500 to-rose-600 text-white border-0 animate-pulse">
                            <Clock className="h-3 w-3 mr-1" />
                            Deadline Soon
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {job.skills.slice(0, 5).map((skill, index) => (
                          <Badge 
                            key={skill} 
                            variant="outline" 
                            className={`text-xs transition-all hover:scale-105 ${
                              index % 3 === 0 ? 'hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:border-blue-300' :
                              index % 3 === 1 ? 'hover:bg-gradient-to-r hover:from-emerald-50 hover:to-green-50 hover:border-emerald-300' :
                              'hover:bg-gradient-to-r hover:from-purple-50 hover:to-violet-50 hover:border-purple-300'
                            }`}
                          >
                            {skill}
                          </Badge>
                        ))}
                        {job.skills.length > 5 && (
                          <Badge variant="outline" className="text-xs bg-gradient-to-r from-muted/50 to-accent/20">
                            +{job.skills.length - 5} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="lg:w-48 space-y-3">
                      <div className="text-right">
                        <div className="text-lg font-semibold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                          {formatSalary(job)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Deadline: {job.deadline.toLocaleDateString()}
                        </div>
                      </div>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                            onClick={() => setSelectedJob(job)}
                          >
                            View Details
                          </Button>
                        </DialogTrigger>
                        
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="text-xl">{selectedJob?.title}</DialogTitle>
                            <DialogDescription className="flex items-center gap-2">
                              <Building className="h-4 w-4" />
                              {selectedJob?.company} • {selectedJob?.location} • {selectedJob?.mode}
                            </DialogDescription>
                          </DialogHeader>

                          {selectedJob && (
                            <div className="space-y-6">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <h4 className="font-semibold mb-2">Compensation</h4>
                                  <p className="text-lg font-semibold text-primary">
                                    {formatSalary(selectedJob)}
                                  </p>
                                </div>
                                <div>
                                  <h4 className="font-semibold mb-2">Application Deadline</h4>
                                  <p className="text-lg">
                                    {selectedJob.deadline.toLocaleDateString()}
                                  </p>
                                </div>
                              </div>

                              <Separator />

                              <div>
                                <h4 className="font-semibold mb-2">Job Description</h4>
                                <p className="text-muted-foreground">{selectedJob.description}</p>
                              </div>

                              <div>
                                <h4 className="font-semibold mb-2">Requirements</h4>
                                <ul className="space-y-1">
                                  {selectedJob.requirements.map((req, i) => (
                                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                      <span className="h-1.5 w-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                                      {req}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div>
                                <h4 className="font-semibold mb-2">Required Skills</h4>
                                <div className="flex flex-wrap gap-2">
                                  {selectedJob.skills.map((skill) => (
                                    <Badge key={skill} variant="outline">
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              {selectedJob.type === 'internship' && selectedJob.conversionPossible && (
                                <div className="p-4 bg-success/10 rounded-lg">
                                  <h4 className="font-semibold text-success mb-1">Conversion Opportunity</h4>
                                  <p className="text-sm text-success/80">
                                    This internship offers the possibility of conversion to a full-time role.
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {user?.role === 'student' && (
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setSelectedJob(null)}>
                                Close
                              </Button>
                              <Button 
                                onClick={() => selectedJob && handleApply(selectedJob.id)}
                                disabled={applying}
                                className="bg-gradient-primary hover:opacity-90"
                              >
                                {applying ? 'Applying...' : 'Apply Now'}
                              </Button>
                            </DialogFooter>
                          )}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}