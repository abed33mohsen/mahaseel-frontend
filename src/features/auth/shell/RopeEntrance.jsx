"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowRight, Sprout } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import FarmerScene from "./FarmerScene";
import styles from "./rope-entrance.module.css";

export default function RopeEntrance({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [opened, setOpened] = useState(false);
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);
  const form = useRef(null);
  const handle = useRef(null);
  const authEntry = pathname === "/login" || pathname === "/signup";
  const visible = opened || !authEntry;
  const maxPull = 96;
  const threshold = 66;
  const Forward = ar ? ArrowLeft : ArrowRight;

  useEffect(() => {
    router.prefetch("/login");
  }, [router]);
  useEffect(() => {
    if (!opened) return;
    const timer = setTimeout(() => {
      const target = form.current?.querySelector("input:not([type=hidden])");
      target?.focus({ preventScroll: true });
    }, 900);
    return () => clearTimeout(timer);
  }, [opened, pathname]);

  function reveal(nextMode = "login") {
    if (opened) return;
    drag.current = null;
    setDragging(false);
    setPull(0);
    setOpened(true);
    if (nextMode === "login" && pathname === "/signup") {
      router.replace("/login" + window.location.search, { scroll: false });
    }
    if (nextMode === "signup" && pathname === "/login")
      router.push("/signup", { scroll: false });
  }
  function start(event) {
    if (event.button !== 0 || opened || drag.current) return;
    drag.current = { y: event.clientY, distance: 0, id: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }
  function move(event) {
    if (!drag.current || drag.current.id !== event.pointerId) return;
    const scale = event.currentTarget.parentElement.clientWidth / 560;
    const distance = Math.min(
      maxPull,
      Math.max(0, (event.clientY - drag.current.y) / scale),
    );
    drag.current.distance = distance;
    setPull(distance);
  }
  function release(event) {
    if (!drag.current || drag.current.id !== event.pointerId) return;
    const complete = drag.current.distance >= threshold;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (complete) reveal();
    else setPull(0);
  }
  function cancel() {
    drag.current = null;
    setDragging(false);
    setPull(0);
  }

  return (
    <div
      className={styles.experience}
      data-open={visible}
      data-dragging={dragging}
    >
      <section className={styles.intro} aria-hidden={visible} inert={visible}>
        <div className={styles.introCopy}>
          <span className={styles.eyebrow}>
            <Sprout size={15} aria-hidden="true" />
            {ar ? "من الأرض… تبدأ الحكاية" : "Every story starts with the land"}
          </span>
          <h1>
            {ar ? (
              <>
                شدّ الحبل.
                <br />
                <span>وافتح باب الخير.</span>
              </>
            ) : (
              <>
                A little pull.
                <br />
                <span>A fresh beginning.</span>
              </>
            )}
          </h1>
          <p>
            {ar
              ? "خطوة صغيرة بتوصلك لأرض مليانة خير. اسحب الحلقة لتحت، وخلّينا نبدأ."
              : "Fresh harvests and new connections await. Pull the ring down to get started."}
          </p>
          <div className={styles.pullHint}>
            <span />
            {ar ? "اسحب الحلقة لتحت" : "Pull the ring down"}
            <ArrowDown size={17} aria-hidden="true" />
          </div>
          <button
            type="button"
            className={styles.direct}
            onClick={() => reveal()}
          >
            {ar ? "أو ادخل مباشرة" : "Or sign in directly"}
            <Forward size={16} aria-hidden="true" />
          </button>
          <p className={styles.newAccount}>
            {ar ? "أول مرة معنا؟" : "New around here?"}{" "}
            <button type="button" onClick={() => reveal("signup")}>
              {ar ? "إنشاء حساب" : "Create an account"}
            </button>
          </p>
        </div>
        <div className={styles.introArt}>
          <FarmerScene pull={pull}>
            <button
              ref={handle}
              type="button"
              className={styles.ropeHandle}
              style={{ "--pull-offset": `${(pull / 460) * 100}%` }}
              aria-label={
                ar
                  ? "اسحب الحبل للأسفل لفتح تسجيل الدخول، أو اضغط Enter"
                  : "Pull the rope down to open sign in, or press Enter"
              }
              aria-controls="auth-form-panel"
              aria-expanded={visible}
              onPointerDown={start}
              onPointerMove={move}
              onPointerUp={release}
              onPointerCancel={cancel}
              onLostPointerCapture={cancel}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  reveal();
                }
              }}
            >
              <span className={styles.ring} />
              <ArrowDown size={16} aria-hidden="true" />
            </button>
          </FarmerScene>
          <div className={styles.artCaption}>
            <span>{ar ? "خير الأرض، أقرب إلك" : "Closer to the harvest"}</span>
            <span className={styles.captionLine} />
            <span>MAHASEEL</span>
          </div>
        </div>
        <div className={styles.introFooter}>
          <span>{ar ? "مزارع معتمدة" : "Approved farms"}</span>
          <i />
          <span>{ar ? "شراء مباشر" : "Direct purchase"}</span>
          <i />
          <span>{ar ? "مزادات مباشرة" : "Live auctions"}</span>
        </div>
      </section>
      <div className={styles.revealed} inert={!visible} aria-hidden={!visible}>
        <main id="main" className={styles.formSide}>
          <div className={styles.formCard} ref={form} id="auth-form-panel">
            {authEntry && (
              <div className={styles.formEyebrow}>
                <span />
                {ar ? "بداية خير" : "A fresh start"}
              </div>
            )}
            {children}
          </div>
          <Link href="/market" className={styles.marketLink}>
            {ar ? "تصفّح السوق" : "Explore the market"}
            <Forward size={15} aria-hidden="true" />
          </Link>
        </main>
        <aside className={styles.sideArt}>
          <span className={styles.sideEyebrow}>
            {ar ? "من أرض المزارع… إلك" : "From their farm to your table"}
          </span>
          <FarmerScene opened />
          <div className={styles.sideCopy}>
            <h2>{ar ? "كل بداية، فيها خير." : "Good things start here."}</h2>
            <p>
              {ar
                ? "محاصيل تجمعك بأصحاب الأرض، لخير يوصل طازج وثقة تكبر كل يوم."
                : "Meet the people behind your harvest. Fresh produce, closer connections."}
            </p>
          </div>
          <div className={styles.sideFooter}>
            <Sprout size={17} aria-hidden="true" />
            <span>
              {ar
                ? "نزرع الثقة. ونحصد الخير."
                : "Rooted in trust. Growing together."}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
