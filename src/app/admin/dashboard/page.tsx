
import AuthGuard from "@/components/auth/auth-guard";
import AdminDashboard from "@/components/admin/admin-dashboard";

export default function AdminDashboardPage() {
  return (
    <AuthGuard role="admin">
        <AdminDashboard />
    </AuthGuard>
  );
}
