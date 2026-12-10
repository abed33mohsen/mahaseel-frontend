import { adminMeta } from "@/features/admin/admin-metadata";
import Reports from "@/features/admin/reports/AdminReports";
export const generateMetadata = adminMeta("navReports");
export default function Page() {
    return <Reports />;
}
