
interface UpdateCardProps {
  title: string;
  date?: string; // optional when using "just now"
  time?: string; // optional when using "just now"
  description: string;
  timestampText?: string; // pass "just now" or any custom
}

export default function UpdateCard({
  title,
  date,
  time,
  description,
  timestampText,
}: UpdateCardProps) {
  const footer = timestampText ?? (date && time ? `${date} | ${time}` : undefined);

  return (
    <div className="bg-gray-100 lg:p-6 sm:p-4 rounded-xl shadow-sm space-y-2 mb-4 border">
      <div>
        <h4 className="lg:text-sm font-medium  sm:text-xs">{title}</h4>
        <p className="text-xs text-gray-700">{description}</p>
      </div>
      {footer && <p className="text-xs lg:pt-8 text-gray-500">{footer}</p>}
    </div>
  );
}
