
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  AuthProvider,
  User,
  sendEmailVerification,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { useAuth, useFirestore } from "@/firebase";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().optional(),
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }).optional(),
});

type AuthFormProps = {
  mode: "login" | "signup" | "admin-login";
};

const designatedAdminEmails = [
    "eleandrejohn503@gmail.com",
    "ejdelrosario.jhs@assumptaseminary.ph.education",
].map(e => e.toLowerCase());

export function AuthForm({ mode: initialMode }: AuthFormProps) {
  const [mode, setMode] = useState<"login" | "signup" | "admin-login" | "reset-password">(initialMode);
  const [loading, setLoading] = useState(true); // Start loading to handle redirect
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  useEffect(() => {
    if (!auth) return;
    
    getRedirectResult(auth)
      .then(async (result) => {
        if (result) {
          // A redirect just happened. User is back from Google.
          // Keep loading until we're done.
          await handleLoginSuccess(result.user);
        } else {
          // No redirect result, so we're not in a post-login state.
          // Stop the initial loading.
          setLoading(false);
        }
      })
      .catch((error: any) => {
        if (error.code !== 'auth/popup-closed-by-user') {
            toast({
              variant: "destructive",
              title: "Authentication Failed",
              description: error.message,
            });
        }
        setLoading(false);
      });
  }, [auth, toast, router]);

  const titles = {
    login: "Welcome Back",
    signup: "Create an Account",
    "admin-login": "Admin Login",
    "reset-password": "Reset Password",
  };

  const descriptions = {
    login: "Sign in to access the music archive.",
    signup: "Join our community of musicians and faithful.",
    "admin-login": "Enter credentials for administrative access.",
    "reset-password": "Enter your email to receive a password reset link.",
  };
  
  const handleAdminRoleCheck = (user: User) => {
    return user.email && designatedAdminEmails.includes(user.email.toLowerCase());
  };

  const createUserDocument = async (user: User, name?: string | null) => {
    if (!firestore) return;
    const userRef = doc(firestore, 'users', user.uid);
    const userDoc = await getDoc(userRef);
    if (!userDoc.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: name || user.displayName || user.email?.split('@')[0],
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      });
    } else {
      await setDoc(userRef, {
        lastLoginAt: serverTimestamp(),
      }, { merge: true });
    }
  };

  const handleLoginSuccess = async (user: User, nameOnSignup?: string) => {
    await createUserDocument(user, nameOnSignup);
    const isAdmin = handleAdminRoleCheck(user);
    
    if (initialMode === 'admin-login') {
        if(isAdmin) {
            toast({ title: "Admin Login Successful" });
            router.push("/admin/dashboard");
        } else {
            toast({
                variant: "destructive",
                title: "Login Failed",
                description: "You do not have administrative privileges.",
            });
            if (auth) {
                await auth.signOut();
            }
            setLoading(false); // Stop loading on failure
        }
    } else {
        toast({ title: "Login Successful" });
        router.push("/dashboard");
    }
  };


  async function handleSocialSignIn(provider: AuthProvider) {
    setLoading(true);
    if (!auth || !firestore) {
      toast({ variant: "destructive", title: "Firebase not initialized." });
      setLoading(false);
      return;
    }
    await signInWithRedirect(auth, provider);
  }


  const handlePasswordReset = async () => {
    const email = form.getValues("email");
    if (!email) {
      form.setError("email", { type: "manual", message: "Please enter your email address." });
      return;
    }
    setLoading(true);
    if (!auth) {
      toast({ variant: 'destructive', title: 'Error', description: 'Firebase not initialized.' });
      setLoading(false);
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        title: 'Password Reset Email Sent',
        description: 'Please check your inbox for instructions to reset your password.',
      });
      setMode('login');
      form.reset();
    } catch (error: any) {
      let description = "An unexpected error occurred. Please try again.";
      if (error.code === "auth/user-not-found") {
          description = "No account found with this email address."
      } else if (error.code === "auth/invalid-email") {
          description = "Please enter a valid email address."
      }
      toast({
        variant: 'destructive',
        title: 'Password Reset Failed',
        description: description,
      });
    } finally {
      setLoading(false);
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    if (!auth || !firestore) {
        toast({ variant: "destructive", title: "Firebase not initialized." });
        setLoading(false);
        return;
    }
    try {
      if (mode === "signup") {
        if (!values.password) {
            toast({ variant: 'destructive', title: 'Password is required for signup.'});
            setLoading(false);
            return;
        }
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
        if (values.name) {
            await updateProfile(userCredential.user, { displayName: values.name });
        }
        await sendEmailVerification(userCredential.user);
        toast({ title: "Account Created", description: "Verification email sent! Please check your inbox." });
        await handleLoginSuccess(userCredential.user, values.name);

      } else { // login or admin-login
        if (!values.password) {
            toast({ variant: 'destructive', title: 'Password is required for login.'});
            setLoading(false);
            return;
        }
        const userCredential = await signInWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
        
        await handleLoginSuccess(userCredential.user);
      }
    } catch (error: any) {
        let description = "An unexpected error occurred.";
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
            description = "Invalid credentials. Please check your email and password.";
        } else if (error.code === 'auth/email-already-in-use') {
            description = "An account with this email already exists."
        }

        toast({
            variant: "destructive",
            title: "Authentication Failed",
            description: description,
        });
        setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-sm border-primary/20 bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline text-2xl font-bold">{titles[mode]}</CardTitle>
        <CardDescription>{descriptions[mode]}</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
             {mode === 'login' && (
              <div className="space-y-4">
                  <div>
                    <Button variant="outline" type="button" onClick={() => handleSocialSignIn(new GoogleAuthProvider())} disabled={loading} className="w-full">
                      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 
                        <svg role="img" viewBox="0 0 24 24" className="mr-2 h-4 w-4"><path fill="currentColor" d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.62 1.9-5.12 1.9-4.4 0-7.9-3.64-7.9-8.14s3.5-8.14 7.9-8.14c2.5 0 4.13.93 5.4 2.18l2.6-2.6C16.96 2.45 14.82 1.5 12.48 1.5c-6.14 0-11.02 4.86-11.02 10.98s4.88 10.98 11.02 10.98c2.9 0 5.42-.96 7.2-2.7l.1-.12c1.86-1.86 2.6-4.36 2.6-7.38v-.62H12.48z"></path></svg>
                      }
                      Sign in with Google
                    </Button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                    </div>
                  </div>
              </div>
            )}
            {mode === "signup" && (
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your Name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="user@domain.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {mode !== 'reset-password' && (
                <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            )}
             {mode === 'login' && (
              <div className="text-right text-sm">
                <button type="button" onClick={() => setMode('reset-password')} className="underline text-primary/80 hover:text-primary">
                  Forgot Password?
                </button>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col">
            {mode === 'reset-password' ? (
                <Button type="button" onClick={handlePasswordReset} disabled={loading} className="w-full">
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Send Reset Link
                </Button>
            ) : (
                <Button type="submit" disabled={loading} className="w-full">
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {mode === "signup" && "Create Account"}
                    {(mode === "login" || mode === "admin-login") && "Sign In"}
                </Button>
            )}
            <div className="mt-4 text-center text-sm">
              {mode === "login" ? (
                <>
                  No account?{" "}
                  <Link href="/signup" className="underline text-primary/80 hover:text-primary">
                    Sign up
                  </Link>
                </>
              ) : mode === 'signup' ? (
                <>
                  Already have an account?{" "}
                  <Link href="/login" className="underline text-primary/80 hover:text-primary">
                    Sign in
                  </Link>
                </>
              ) : mode === 'reset-password' ? (
                <>
                  Remember your password?{" "}
                  <button type="button" onClick={() => { setMode('login'); form.reset(); }} className="underline text-primary/80 hover:text-primary">
                    Sign in
                  </button>
                </>
              ): null}
            </div>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

    