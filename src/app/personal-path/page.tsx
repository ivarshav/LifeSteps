import { Container } from "@/components/layout/Container";
import { getAllCategories, getPublishedSteps } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PersonalPath } from "./PersonalPath";

export const metadata = pageMetadata({
  title: "מסלול אישי",
  description:
    "בוחרים מה קורה עכשיו או בקרוב ומקבלים הצעות למדריכים שמתאימים לשלב בחיים.",
  path: "/personal-path/",
});

export default function PersonalPathPage() {
  const guides = getPublishedSteps().map(({ id, title, nid, categoryId }) => ({
    id,
    title,
    nid,
    categoryId,
  }));
  const categories = getAllCategories().map(({ id, title }) => ({ id, title }));
  return (
    <Container className="py-9 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-[var(--gray-900)] sm:text-4xl">
          מסלול אישי
        </h1>
        <p className="mt-2 text-[var(--gray-700)]">
          ספרו מה קורה עכשיו או בקרוב, ותקבלו מדריכים לשלב בחיים ודברים נוספים
          שכדאי לשקול.
        </p>
        <p className="mt-2 mb-6 text-sm text-[var(--gray-600)]">
          בלי חשבון. אפשר לדלג על כל שאלה. התשובות לא נשלחות ולא נשמרות לאחר
          רענון. רק המסלול שבוחרים לשמור, כולל שמו, נשמר בדפדפן הזה.
        </p>
        <PersonalPath guides={guides} categories={categories} />
      </div>
    </Container>
  );
}
