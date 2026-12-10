import SiteShell from "@/components/site/SiteShell";
import AdminShell from "@/features/admin/AdminShell";
export default function AdminLayout({ children }) {
    return (<SiteShell>
      <AdminShell>{children}</AdminShell>
    </SiteShell>);
}
