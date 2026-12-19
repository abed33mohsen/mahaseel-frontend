import { defineDict } from "@/lib/i18n/translate";
export default defineDict({
  ar: {
    title: "المفضلة",
    subtitle: "محاصيل عجبتك، محفوظة لوقت ما ترجع إلها.",
    local: "محفوظة على هذا المتصفح فقط، وليست مرتبطة بحسابك أو أجهزتك الأخرى.",
    snapshot:
      "الأسعار والمعلومات من وقت الحفظ. افتح المنتج للتأكد من السعر والتوفر الحاليين.",
    add: "حفظ {name} في المفضلة",
    remove: "إزالة {name} من المفضلة",
    added: "تمت الإضافة للمفضلة",
    removed: "تمت الإزالة من المفضلة",
    failed: "تعذّر حفظ التغيير على هذا المتصفح. حاول مجددًا.",
    limit: "وصلت للحد الأقصى: 100 منتج. أزل منتجًا قبل إضافة آخر.",
    empty: "لسه ما حفظت منتجات",
    emptyHint: "اضغط القلب على أي منتج عجبك وبتلاقيه هون.",
    browse: "تصفّح السوق",
    open: "عرض المنتج",
    loading: "جارٍ تحميل المفضلة…",
    count: "{n} منتج محفوظ",
    fixed: "سعر ثابت",
    auction: "مزاد",
    savedPrice: "السعر وقت الحفظ",
  },
  en: {
    title: "Favorites",
    subtitle: "Harvests you like, saved for your next visit.",
    local:
      "Saved on this browser only, shared on this browser rather than linked to your account or other devices.",
    snapshot:
      "Prices and details are from when you saved. Open the product to check its current price and availability.",
    add: "Save {name} to favorites",
    remove: "Remove {name} from favorites",
    added: "Added to favorites",
    removed: "Removed from favorites",
    failed: "Couldn't save this change on your browser. Try again.",
    limit:
      "You have reached 100 saved products. Remove one before saving another.",
    empty: "No favorites yet",
    emptyHint: "Tap the heart on a product you like to find it here.",
    browse: "Browse the market",
    open: "View product",
    loading: "Loading favorites…",
    count: "{n} saved products",
    fixed: "Fixed price",
    auction: "Auction",
    savedPrice: "Price when saved",
  },
});
