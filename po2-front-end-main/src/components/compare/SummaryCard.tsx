import type { FC } from 'react';
import { CheckCircle, AlertTriangle, AlertOctagon, Edit3 } from 'lucide-react';

type SummaryCardProps = {
  title: string;
  count: number;
  color: 'green' | 'yellow' | 'red' | 'gray';
  subtitle: string;
  onViewAll: () => void;
};

const SummaryCard: FC<SummaryCardProps> = ({
  title,
  count,
  color,
  subtitle,
  onViewAll,
}) => {
  const colorMap = {
    green: {
      bg: 'bg-green-100',
      text: 'text-green-800',
      icon: <CheckCircle size={16} />,
    },
    yellow: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      icon: <AlertTriangle size={16} />,
    },
    red: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      icon: <AlertOctagon size={16} />,
    },
    gray: {
      bg: 'bg-gray-100',
      text: 'text-gray-800',
      icon: <Edit3 size={16} />,
    },
  };

  const { bg, text, icon } = colorMap[color];

  return (
    <div className="bg-gray-50 p-3 md:p-4 lg:p-6 rounded-2xl shadow-sm flex flex-col justify-between min-h-[200px] md:min-h-[180px] lg:min-h-[280px] h-full">
      <div>
        <div
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs md:text-sm font-medium ${bg} ${text}`}
        >
          {icon}
          {count}
        </div>
        <h3 className="mt-2 md:mt-3 lg:mt-4 text-sm md:text-sm lg:text-base font-semibold text-gray-800 leading-tight">
          {title}
        </h3>
        <p className="text-xs md:text-xs lg:text-sm text-gray-500 mt-1 leading-tight">
          {subtitle}
        </p>
      </div>
      <button
        onClick={onViewAll}
        className="mt-3 md:mt-4 lg:mt-6 text-xs md:text-sm border border-black w-full rounded-lg px-2 md:px-3 lg:px-4 py-1 hover:bg-gray-100 transition"
      >
        View all
      </button>
    </div>
  );
};

export default SummaryCard;