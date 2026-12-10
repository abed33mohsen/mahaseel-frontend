import { adminMeta } from "@/features/admin/admin-metadata";
import AuditLog from "@/features/admin/audit/AuditLog";
export const generateMetadata = adminMeta("navAudit");
export default function Page() {
    return <AuditLog />;
}
