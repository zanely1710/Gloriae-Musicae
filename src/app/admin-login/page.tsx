
import { AuthForm } from "@/components/auth/auth-form";
import { Logo } from "@/components/logo";

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
        <div className="absolute top-8 left-8">
            <Logo />
        </div>
        <AuthForm mode="admin-login" />
    </div>
  );
}
