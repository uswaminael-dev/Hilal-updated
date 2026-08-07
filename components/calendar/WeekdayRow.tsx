import { getWeekdayLabels, type WeekStart } from "@/lib/calendar/gregorian";

export function WeekdayRow({ weekStartsOn }: { weekStartsOn: WeekStart }) {
  const labels = getWeekdayLabels(weekStartsOn);
  return (
    <div className="grid grid-cols-7 mb-2" role="row">
      {labels.map((label) => (
        <div
          key={label}
          role="columnheader"
          className="text-center text-xs font-medium uppercase tracking-wider text-text-faint py-2"
        >
          {label}
        </div>
      ))}
    </div>
  );
}
