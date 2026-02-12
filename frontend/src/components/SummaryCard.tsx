interface SummaryCardProps {
  title: string;
  value: string | number;
}

export function SummaryCard({ title, value }: SummaryCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-4 py-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}
