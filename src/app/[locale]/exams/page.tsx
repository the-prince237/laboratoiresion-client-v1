import { getExamCategories } from "@/lib/content/exams";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

export default async function ExamsPage() {
  const locale = (await getLocale()) as Locale
  const t = await getTranslations('exams')
  const examsByCategories = await getExamCategories(locale)
  return <>
    {examsByCategories.map((cat) => (
      <section
        key={cat.tag}
        id={cat.tag}
        className="scroll-mt-28 p-4"
      >
        <h2 className="text-2xl font-bold mb-4">{cat.label}</h2>
        {cat.description && <p className="mb-4 text-gray-600">{cat.description}</p>}
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100">
                {cat.columns.map((col) => (
                  <th key={col.tag} className="px-4 py-2 border-b text-left font-semibold whitespace-nowrap">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cat.exams.length === 0 ? (
                <tr>
                  <td colSpan={cat.columns.length} className="px-4 py-4 text-center text-gray-500">
                    {t('page.noExams')}
                  </td>
                </tr>
              ) : (
                cat.exams.map((exam, i) => (
                  <tr key={i} className="border-b">
                    {cat.columns.map((col) => (
                      <td key={col.tag} className="px-4 py-2 whitespace-nowrap">
                        {exam[col.tag]}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    ))}
  </>;
}
