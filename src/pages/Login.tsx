import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff, GraduationCap } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { useAppStore } from '@/store/app';
import { authAPI } from '@/lib/api';
import { demoCredentials } from '@/lib/mock-data';
import { toast } from 'sonner';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  
  const { login } = useAuthStore();
  const { addNotification } = useAppStore();

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { user, token } = await authAPI.login(email, password);
      login(user, token);
      
      addNotification({
        title: 'Welcome back!',
        message: `Successfully logged in as ${user.name}`,
        type: 'success',
      });
      
      toast.success(`Welcome back, ${user.name}!`);
      navigate(from, { replace: true });
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (role: keyof typeof demoCredentials) => {
    const credentials = demoCredentials[role];
    setEmail(credentials.email);
    setPassword(credentials.password);
    
    // Auto-login after a brief delay
    setTimeout(async () => {
      setIsLoading(true);
      try {
        const { user, token } = await authAPI.login(credentials.email, credentials.password);
        login(user, token);
        
        addNotification({
          title: `Demo Login - ${role.toUpperCase()}`,
          message: `Logged in as ${user.name}`,
          type: 'success',
        });
        
        toast.success(`Demo login successful! Welcome, ${user.name}`);
        navigate('/dashboard', { replace: true });
      } catch (error: any) {
        toast.error(error.message || 'Login failed');
      } finally {
        setIsLoading(false);
      }
    }, 500);
  };

  const demoRoles = [
    { key: 'student' as const, label: 'Student', color: 'bg-primary/10 text-primary' },
    { key: 'admin' as const, label: 'Placement Cell', color: 'bg-destructive/10 text-destructive' },
    { key: 'mentor' as const, label: 'Mentor', color: 'bg-success/10 text-success' },
    { key: 'recruiter' as const, label: 'Recruiter', color: 'bg-warning/10 text-warning' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-background bg-gradient-hero p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-2xl bg-gradient-primary flex items-center justify-center mb-4">
              <GraduationCap className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold gradient-text">Campus Portal</h1>
          <p className="text-muted-foreground">
            Placement Management System
          </p>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="demo">Demo Access</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle>Sign In</CardTitle>
                <CardDescription>
                  Enter your credentials to access your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={isLoading}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isLoading}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-primary hover:opacity-90" 
                    disabled={isLoading}
                  >
                    {isLoading ? 'Signing in...' : 'Sign In'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="demo">
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle>Demo Access</CardTitle>
                <CardDescription>
                  Quick access with demo accounts for testing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {demoRoles.map((role) => (
                  <Button
                    key={role.key}
                    variant="outline"
                    className="w-full justify-between h-12"
                    onClick={() => handleDemoLogin(role.key)}
                    disabled={isLoading}
                  >
                    <div className="flex items-center gap-3">
                      <Badge className={role.color}>
                        {role.label}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {demoCredentials[role.key].email}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      Click to login
                    </span>
                  </Button>
                ))}
                
                <div className="mt-4 p-3 bg-accent/50 rounded-lg">
                  <p className="text-xs text-muted-foreground text-center">
                    All demo accounts use password: <code className="font-mono">demo123</code>
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <p className="text-center text-xs text-muted-foreground">
          Campus Placement Portal v1.0 - Built for seamless placement management
        </p>
      </div>
    </div>
  );
}