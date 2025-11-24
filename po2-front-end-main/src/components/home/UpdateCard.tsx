interface UpdateCardProps {
  title: string;
  date: string;
  time: string;
  badge: string;
  description: string;
  badgeColor: string;
}

export default function UpdateCard({
  title,
  date,
  time,
  badge,
  description,
  badgeColor,
}: UpdateCardProps) {
  return (
    <div className="bg-gray-100 p-6 rounded-xl  shadow-sm space-y-2 mb-4 border w-full">
      <div className="flex justify-between items-center w-full">
        <h4 className="text-sm font-medium break-words text-wrap whitespace-break-spaces w-[62%]">
          {title}
        </h4>
        <span
          className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap inline-flex items-center ${badgeColor}`}
        >
          {badge}
        </span>
      </div>
      <p className="text-xs text-gray-500">{`${date} | ${time}`}</p>
      <div className="flex items-center gap-2 border p-2 rounded-sm">
        <img src="/icon (17).svg" alt="icon" className="w-4 h-4" />
        <p className="text-xs text-gray-700">{description}</p>
      </div>
    </div>
  );
}
