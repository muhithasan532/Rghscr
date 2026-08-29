import { useMemo } from "react";
import { useLanguage } from "@/lib/i18n";
import { localizeDigits } from "@/lib/cms";
import {
  FIXED_FEE_KEYS,
  BN_MONTHS,
  EN_MONTHS,
  type StudentFee,
  type FeeItem,
} from "@/lib/cms";
import type { StudentRow } from "@/lib/data-service";

/** Column list of the four fixed fees (admission, session, half-yearly, final). */
const FIXED_FEE_LABELS: FeeItem[] = [
  { key: "admission_fee", labelBn: "ভর্তি ফি", labelEn: "Admission", amount: 0 },
  { key: "session_fee", labelBn: "সেশন ফি", labelEn: "Session", amount: 0 },
  { key: "halfyearly_fee", labelBn: "অর্ধ-বার্ষিক পরীক্ষার ফি", labelEn: "Half-Yearly Exam", amount: 0 },
  { key: "final_fee", labelBn: "ফাইনাল পরীক্ষার ফি", labelEn: "Final Exam", amount: 0 },
];

const MONTH_KEYS = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
];
const MONTH_LABELS = ({ bn }: { bn: boolean }) =>
  MONTH_KEYS.map((m, i) => ({
    key: `${m}_fee`,
    labelBn: BN_MONTHS[i]!,
    labelEn: EN_MONTHS[i]!,
  }));

function localizeAmount(n: number, lang: "bn" | "en"): string {
  const s = Number.isInteger(n) ? String(n) : n.toFixed(2);
  return localizeDigits(s, lang);
}

export function FeePanel({
  students,
  feeMap,
  editing,
  onChange,
  showTotal = true,
}: {
  /** Students already filtered to the selected year + class. */
  students: StudentRow[];
  /** Fees keyed by student.student_id for the selected year. */
  feeMap: Map<string, StudentFee>;
  editing?: boolean;
  onChange?: (studentId: string, feeKey: string, value: number) => void;
  /** Show the per-student "মোট" (total) column. Public fees view passes false. */
  showTotal?: boolean;
}) {
  const { lang } = useLanguage();
  const isBn = lang === "bn";
  const monthCells = useMemo(() => MONTH_LABELS({ bn: isBn }), [isBn]);

  if (students.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        {isBn ? "এই শ্রেণি ও শিক্ষাবর্ষে কোনো শিক্ষার্থী নেই।" : "No students in this class & year."}
      </p>
    );
  }

  const num = (studentId: string, key: string): number => {
    const fee = feeMap.get(studentId);
    if (!fee) return 0;
    if (key === "admission_fee") return fee.admissionFee;
    if (key === "session_fee") return fee.sessionFee;
    if (key === "halfyearly_fee") return fee.halfyearlyFee;
    if (key === "final_fee") return fee.finalFee;
    return fee.months[key] ?? 0;
  };

  const cell = (studentId: string, key: string, label: string) => {
    const value = num(studentId, key);
    if (editing) {
      return (
        <input
          type="number"
          min={0}
          value={value}
          onChange={(e) => onChange?.(studentId, key, Math.max(0, Number(e.target.value) || 0))}
          title={label}
          className="w-full min-w-20 rounded border border-input bg-background px-2 py-2 text-center text-sm font-semibold outline-none focus:ring-2 focus:ring-ring"
        />
      );
    }
    return (
      <span className={value ? "font-semibold" : "text-muted-foreground"}>
        {value ? localizeAmount(value, lang) : "—"}
      </span>
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="sticky left-0 z-10 bg-muted/50 px-3 py-2 text-left text-xs font-bold">
              {isBn ? "আইডি" : "ID"}
            </th>
            <th className="sticky left-16 z-10 bg-muted/50 px-3 py-2 text-left text-xs font-bold">
              {isBn ? "নাম" : "Name"}
            </th>
            {FIXED_FEE_LABELS.map((f) => (
              <th key={f.key} className="px-2 py-2 text-center text-xs font-bold">
                {isBn ? f.labelBn : f.labelEn}
              </th>
            ))}
            {monthCells.map((m) => (
              <th key={m.key} className="px-2 py-2 text-center text-xs font-bold">
                {isBn ? m.labelBn : m.labelEn}
              </th>
            ))}
            {showTotal && (
              <th className="px-2 py-2 text-center text-xs font-bold">
                {isBn ? "মোট" : "Total"}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {students.map((s) => {
            const fixedTotal = FIXED_FEE_KEYS.reduce((sum, k) => sum + num(s.student_id ?? "", k), 0);
            const monthTotal = MONTH_KEYS.reduce(
              (sum, m) => sum + num(s.student_id ?? "", `${m}_fee`),
              0,
            );
            return (
              <tr key={s.id} className="border-b transition-colors hover:bg-muted/20">
                <td className="sticky left-0 z-10 bg-background px-3 py-2 font-bold">
                  {localizeDigits(s.student_id ?? "—", lang)}
                </td>
                <td className="sticky left-16 z-10 bg-background px-3 py-2">
                  <div className="flex items-center gap-2">
                    {s.photo_url ? (
                      <img src={s.photo_url} alt="" className="size-7 rounded-full object-cover" />
                    ) : (
                      <span className="grid size-7 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {s.name?.[0] ?? "?"}
                      </span>
                    )}
                    {s.name}
                  </div>
                </td>
                {FIXED_FEE_KEYS.map((k) => (
                  <td key={k} className="px-2 py-2 text-center">
                    {cell(s.student_id ?? "", k, isBn ? FIXED_FEE_LABELS.find((f) => f.key === k)?.labelBn! : k)}
                  </td>
                ))}
                {MONTH_KEYS.map((m) => (
                  <td key={m} className="px-2 py-2 text-center">
                    {cell(s.student_id ?? "", `${m}_fee`, m)}
                  </td>
                ))}
                {showTotal && (
                  <td className="px-2 py-2 text-center font-bold">
                    {localizeAmount(fixedTotal + monthTotal, lang)}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
