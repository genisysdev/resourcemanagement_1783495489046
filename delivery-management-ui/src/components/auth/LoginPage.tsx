import { loginWithAzureRedirect, loginWithTestUser } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface LoginPageProps {
  onLogin: () => void;
}

export function LoginPage({ onLogin }: Readonly<LoginPageProps>) {
  const handleAzureLogin = async () => {
      loginWithAzureRedirect()
        .then(() => console.log("Redirect login initiated."))
        .catch((error) => console.error("Error during redirect login:", error));
  };

  const handleTestLogin = async () => {
    try {
      await loginWithTestUser();
      onLogin();
    } catch (error) {
      console.error('Test login failed:', error);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="w-full max-w-sm space-y-6 p-8 rounded-lg border bg-card text-card-foreground shadow-lg">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold">Welcome to Genisys Delivery Hub</h1>
          <p className="text-muted-foreground">Please sign in to continue</p>
        </div>
        
        <div className="space-y-1">
          <Button
            className="w-full"
            onClick={handleAzureLogin}
            variant="default"
          >
            Sign in with Azure AD
          </Button>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          <Button
            className="w-full"
            onClick={handleTestLogin}
            variant="outline"
          >
            Sign in as Test User
          </Button>
        </div>
      </div>
    </div>
  );
}