import { adminMeta } from "@/features/admin/admin-metadata";
import Broadcast from "@/features/admin/notifications/BroadcastNotifications";
export const generateMetadata = adminMeta("navBroadcast");
export default function Page() {
    return <Broadcast />;
}
