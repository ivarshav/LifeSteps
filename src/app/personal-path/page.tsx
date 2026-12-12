import { Container } from "@/components/layout/Container";
import { getPublishedSteps } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PersonalPath } from "./PersonalPath";

export const metadata = pageMetadata({
  title: "מסלול אישי",
  description:
    "בוחרים מה קורה עכשיו או בקרוב ומקבלים הצעות למדריכים שמתאימים לשלב בחיים.",
  path: "/personal-path/",
});

export default function PersonalPathPage() {
  const guides = getPublishedSteps().map(({ id, title, nid }) => ({
    id,
    title,
    nid,
  }));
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
          רענון. רק מדריכים שבוחרים לשמור נשמרים בדפדפן הזה.
        </p>
        <PersonalPath guides={guides} />
      </div>
    </Container>
  );
}
