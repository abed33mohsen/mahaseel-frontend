import { adminMeta } from "@/features/admin/admin-metadata";
import Dashboard from "@/features/admin/dashboard/AdminDashboard";
export const generateMetadata = adminMeta("navDashboard");
export default function Page() {
    return <Dashboard />;
}
