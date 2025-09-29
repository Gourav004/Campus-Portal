import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Calendar, GraduationCap, Award, Download, Edit, Camera, Star, Briefcase, Upload } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useAuthStore } from '@/store/auth';
import { studentsAPI } from '@/lib/api';
import { StudentProfile } from '@/lib/mock-data';
import { toast } from 'sonner';

export default function Profile() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'student') {
      loadProfile();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      if (user?.id) {
        const profileData = await studentsAPI.getStudentProfile(user.id);
        setProfile(profileData);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const calculateCompletion = () => {
    if (!profile) return 0;
    
    const fields = [
      profile.personalDetails.phone,
      profile.personalDetails.dateOfBirth,
      profile.personalDetails.address,
      profile.education.degree,
      profile.education.branch,
      profile.education.cgpa,
      profile.skills.length > 0,
      profile.resume
    ];
    
    const completed = fields.filter(Boolean).length;
    return Math.round((completed / fields.length) * 100);
  };

  const getSkillLevel = (skill: any) => {
    if (typeof skill === 'string') return 'Beginner';
    return skill.level || 'Beginner';
  };

  const getSkillColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'expert': return 'from-emerald-500 to-green-600';
      case 'advanced': return 'from-blue-500 to-indigo-600';
      case 'intermediate': return 'from-amber-500 to-orange-600';
      default: return 'from-slate-500 to-gray-600';
    }
  };

  const getCompletionColor = (percentage: number) => {
    if (percentage >= 80) return 'from-emerald-500 to-green-600';
    if (percentage >= 60) return 'from-blue-500 to-indigo-600';
    if (percentage >= 40) return 'from-amber-500 to-orange-600';
    return 'from-red-500 to-rose-600';
  };

  if (loading) {
    return (
      <div className="flex-1 space-y-6 p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-32 bg-gradient-to-r from-muted/50 to-muted rounded-2xl"></div>
          <div className="grid gap-6 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-48 bg-gradient-to-br from-muted/50 to-muted rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (user?.role !== 'student') {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-md text-center glass-effect">
          <CardContent className="p-8">
            <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Profile Access</h2>
            <p className="text-muted-foreground">
              Profile page is only available for students.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-md text-center glass-effect">
          <CardContent className="p-8">
            <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Profile Found</h2>
            <p className="text-muted-foreground mb-6">
              Complete your profile to get started.
            </p>
            <Button className="bg-gradient-primary hover:opacity-90">
              Complete Profile
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completionPercentage = calculateCompletion();

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Profile Header */}
      <Card className="glass-effect border-gradient-primary">
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 p-1">
                <Avatar className="w-full h-full">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="text-2xl bg-gradient-to-br from-primary/10 to-secondary/10">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="absolute bottom-0 right-0 h-8 w-8 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Camera className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 space-y-4">
              <div>
                <h1 className="text-3xl font-bold gradient-text">{user.name}</h1>
                <p className="text-lg text-muted-foreground">
                  {profile.education.degree} in {profile.education.branch}
                </p>
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    {user.email}
                  </div>
                  {profile.personalDetails.phone && (
                    <div className="flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      {profile.personalDetails.phone}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Profile Completion</span>
                  <span className="text-sm font-semibold">{completionPercentage}%</span>
                </div>
                <div className="relative">
                  <Progress value={completionPercentage} className="h-2" />
                  <div 
                    className={`absolute top-0 left-0 h-2 rounded-full bg-gradient-to-r ${getCompletionColor(completionPercentage)} transition-all duration-500`}
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {completionPercentage < 100 && 'Complete your profile to get better job recommendations'}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button variant="outline" className="flex items-center gap-2">
                <Edit className="h-4 w-4" />
                Edit Profile
              </Button>
              {profile.resume && (
                <Button variant="outline" className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Download CV
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Sections */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Personal Details */}
        <Card className="glass-effect border-gradient-subtle">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile.personalDetails.dateOfBirth && (
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Date of Birth</p>
                  <p className="font-medium">{new Date(profile.personalDetails.dateOfBirth).toLocaleDateString()}</p>
                </div>
              </div>
            )}
            
            {profile.personalDetails.address && (
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Address</p>
                  <p className="font-medium">{profile.personalDetails.address}</p>
                </div>
              </div>
            )}

            {(profile.personalDetails.linkedin || profile.personalDetails.github) && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Social Links</p>
                <div className="flex flex-wrap gap-2">
                  {profile.personalDetails.linkedin && (
                    <Badge variant="outline" className="capitalize">
                      LinkedIn
                    </Badge>
                  )}
                  {profile.personalDetails.github && (
                    <Badge variant="outline" className="capitalize">
                      GitHub
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Education */}
        <Card className="glass-effect border-gradient-subtle">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Education
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Degree</p>
              <p className="font-medium">{profile.education.degree}</p>
            </div>
            
            <div>
              <p className="text-sm text-muted-foreground">Branch</p>
              <p className="font-medium">{profile.education.branch}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Current Semester</p>
                <p className="font-medium">{profile.education.semester}</p>
              </div>
              
              {profile.education.cgpa && (
                <div>
                  <p className="text-sm text-muted-foreground">CGPA</p>
                  <p className="font-medium">{profile.education.cgpa}/10</p>
                </div>
              )}
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Graduation Year</p>
              <p className="font-medium">{profile.education.year}</p>
            </div>
          </CardContent>
        </Card>

        {/* Skills */}
        <Card className="glass-effect border-gradient-subtle">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Skills & Expertise
            </CardTitle>
          </CardHeader>
          <CardContent>
            {profile.skills.length > 0 ? (
              <div className="space-y-3">
                {profile.skills.map((skill, index) => {
                  const skillName = typeof skill === 'string' ? skill : skill.name;
                  const skillLevel = getSkillLevel(skill);
                  const gradientColor = getSkillColor(skillLevel);
                  
                  return (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${gradientColor}`} />
                        <span className="font-medium">{skillName}</span>
                      </div>
                      <Badge 
                        variant="outline" 
                        className={`bg-gradient-to-r ${gradientColor} text-white border-0`}
                      >
                        {skillLevel}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No skills added yet</p>
                <Button variant="outline" className="mt-4">Add Skills</Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Resume & Documents */}
        <Card className="glass-effect border-gradient-subtle">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Resume & Documents
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile.resume ? (
              <div className="p-4 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-lg border border-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Resume.pdf</p>
                    <p className="text-sm text-muted-foreground">Uploaded on {new Date().toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 border-2 border-dashed border-muted rounded-lg">
                <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">No resume uploaded</p>
                <Button className="bg-gradient-primary hover:opacity-90">
                  Upload Resume
                </Button>
              </div>
            )}

            <div>
              <Separator className="my-4" />
              <h4 className="font-medium mb-3">Additional Documents</h4>
              <div className="text-center py-4 text-muted-foreground">
                <p className="text-sm">No additional documents uploaded</p>
                <Button variant="outline" className="mt-2" size="sm">
                  Add Document
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}