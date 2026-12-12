import { Container } from "@/components/layout/Container";
import { getAllCategories, getPublishedSteps } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PersonalPath } from "./PersonalPath";

export const metadata = pageMetadata({
  title: "מסלול אישי",
  description:
    "בוחרים נושא, מקבלים סדר מוצע לצעדים, וממשיכים למדריכים שמתאימים לכם.",
  path: "/personal-path/",
});

export default function PersonalPathPage() {
  const categories = getAllCategories().map(({ id, title }) => ({ id, title }));
  const guides = getPublishedSteps().map(({ id, title, categoryId }) => ({
    id,
    title,
    categoryId,
  }));
  return (
    <Container className="py-9 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-[var(--gray-900)] sm:text-4xl">
          מסלול אישי
        </h1>
        <p className="mt-2 text-[var(--gray-700)]">
          מה כדאי לפתוח קודם, ומה אפשר להשאיר לעיון בהמשך.
        </p>
        <p className="mt-2 mb-6 text-sm text-[var(--gray-600)]">
          בלי חשבון. אפשר לדלג על כל שאלה. התשובות לא נשלחות ולא נשמרות לאחר
          רענון.
        </p>
        <PersonalPath categories={categories} guides={guides} />
      </div>
    </Container>
  );
}
