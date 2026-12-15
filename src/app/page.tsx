import { MapPin, Search } from "lucide-react";
import type { Metadata } from "next";

import { CategoryCard } from "@/components/cards/CategoryCard";
import { PopularActions } from "@/components/home/PopularActions";
import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import {
  getAllCategories,
  getPublishedSteps,
  getStepsByCategory,
} from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "כל צעד בחיים, עם רשימה שאפשר לסמן",
  description:
    "צ'ק ליסטים מסודרים לאירועי החיים הגדולים בישראל — לפי הסדר, עם מסמכים, מועדים ועלויות משוערות.",
  path: "/",
});

export default function HomePage() {
  const categories = getAllCategories();
  const published = getPublishedSteps();

  return (
    <>
      <section className="border-block-end border-[var(--gray-200)] bg-[var(--bg)]">
        <Container className="flex flex-col items-center py-10 text-center lg:py-[4.5rem]">
          <Pill className="bg-[var(--brand-100)] text-[var(--brand-700)]">
            <MapPin aria-hidden size={13} /> מותאם לחיים בישראל
          </Pill>
          <h1 className="mt-4 max-w-[20ch] text-[2.25rem] leading-[1.15] font-bold tracking-[-.02em] text-[var(--gray-900)] sm:text-[3.25rem]">
            מה אתה <span className="text-[var(--brand-600)]">מנסה לעשות</span>?
          </h1>
          <p className="mt-4 max-w-[52ch] text-base leading-[1.6] text-[var(--gray-600)] sm:text-lg">
            בחרו פעולה וקבלו את רשימת המשימות לפי הסדר, עם הסברים,
            מסמכים ומועדים.
          </p>
          <form
            action="/search"
            className="mt-8 flex w-full max-w-[620px] items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--gray-200)] bg-[var(--surface)] p-2 shadow-[var(--shadow-md)] focus-within:ring-2 focus-within:ring-[var(--brand-500)]"
            method="get"
            role="search"
          >
            <label className="sr-only" htmlFor="hero-search">
              חיפוש צעדים
            </label>
            <span className="relative min-w-0 flex-1">
              <Search aria-hidden className="absolute start-3 top-1/2 -translate-y-1/2 text-[var(--gray-500)]" size={17} />
              <input
                className="w-full bg-transparent py-2.5 ps-9 pe-2 text-base text-[var(--gray-800)] outline-none"
                id="hero-search"
                name="q"
                placeholder="למשל: רישיון נהיגה"
                type="search"
              />
            </span>
            <button
              className="min-h-11 shrink-0 rounded-[var(--radius-pill)] ui-button-primary bg-[var(--brand-500)] px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-[var(--brand-600)] sm:px-6"
              type="submit"
            >
              מצאו לי צעדים
            </button>
          </form>
          <h2 className="mt-9 text-sm font-semibold text-[var(--gray-600)]">
            או בחרו פעולה והתחילו:
          </h2>
          <div className="mt-5 w-full">
            <PopularActions />
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-[var(--gray-500)]">
            <span>✓ בלי הרשמה</span>
            <span>✓ בלי מסד נתונים</span>
            <span>
              ✓ {published.length.toLocaleString("he-IL")} צעדים זמינים
            </span>
            <span>✓ השימוש באתר חינם</span>
          </div>
        </Container>
      </section>

      <section className="py-10">
        <Container>
          <div className="mb-5">
            <h2 className="text-2xl font-semibold text-[var(--gray-900)]">
              מה רלוונטי עבורך?
            </h2>
            <p className="mt-1 text-[var(--gray-500)]">
              בהמשך נוכל להתאים את הסדר אליך. בינתיים כל התוכן פתוח וזמין.
            </p>
          </div>
          <Card className="flex flex-wrap items-center gap-5 border-[var(--brand-100)] bg-[linear-gradient(100deg,var(--brand-50),var(--accent-50))] p-6">
            <div className="min-w-60 flex-1">
              <h3 className="text-lg font-semibold text-[var(--gray-900)]">
                עוד לא סיפרת לנו כלום 🙂
              </h3>
              <p className="mt-1.5 max-w-[58ch] text-sm text-[var(--gray-600)]">
                התאמה אישית תגיע בגרסה הבאה. היא תהיה אופציונלית, בלי חשבון,
                ותמיד תשאיר את כל הצעדים גלויים.
              </p>
            </div>
            <Pill>בקרוב: מסלול אישי</Pill>
          </Card>
        </Container>
      </section>

      <section className="scroll-mt-[var(--hdr-h)] py-8" id="categories">
        <Container>
          <div className="mb-5">
            <h2 className="text-2xl font-semibold text-[var(--gray-900)]">
              כל הקטגוריות
            </h2>
            <p className="mt-1 text-[var(--gray-500)]">
              {categories.length.toLocaleString("he-IL")} תחומי חיים, שמהם אפשר
              להגיע לכל צעד בשתי לחיצות.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <CategoryCard
                category={category}
                key={category.id}
                stepCount={getStepsByCategory(category.id).length}
              />
            ))}
          </div>
        </Container>
      </section>

      <section className="py-8">
        <Container>
          <div className="mb-5">
            <h2 className="text-2xl font-semibold text-[var(--gray-900)]">
              איך זה עובד
            </h2>
            <p className="mt-1 text-[var(--gray-500)]">
              שלושה שלבים, בלי הרשמה ובלי סיסמאות.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["בוחרים צעד", "מוצאים את אירוע החיים מקטגוריה או מחיפוש."],
              [
                "עוברים על הרשימה",
                "כל משימה מגיעה עם הסבר, מסמכים וקישורים רשמיים.",
              ],
              [
                "מסמנים וממשיכים",
                "ההתקדמות נשמרת רק בדפדפן, ומחכה גם בביקור הבא.",
              ],
            ].map(([title, text], index) => (
              <Card className="relative p-5 ps-20" key={title}>
                <span
                  aria-hidden="true"
                  className="absolute start-5 top-5 grid size-11 place-items-center rounded-full bg-[var(--brand-500)] text-lg font-bold text-white"
                >
                  {index + 1}
                </span>
                <h3 className="font-semibold text-[var(--gray-900)]">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm text-[var(--gray-500)]">{text}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
