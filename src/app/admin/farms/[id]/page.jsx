import { adminMeta } from "@/features/admin/admin-metadata";
import AdminFarmDetail from "@/features/admin/farms/AdminFarmDetail";
export const generateMetadata = adminMeta("navFarms");
export default async function Page({ params }) {
    const { id } = await params;
    return <AdminFarmDetail id={id}/>;
}
