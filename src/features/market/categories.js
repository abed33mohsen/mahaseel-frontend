import { asList } from "@/lib/api/pagination";
export async function loadCategoryTree(get, opts = {}) {
  const activeOnly = opts.activeOnly ?? true;
  const page = async (q) =>
    asList(
      await get(
        `/categories?${q}&limit=50${activeOnly ? "&isActive=true" : ""}`,
      ),
    );
  const roots = await page("page=1");
  await Promise.all(
    roots.map(async (r) => {
      r.children = await page(`parentId=${r.id}`).catch(() => []);
    }),
  );
  return roots;
}
