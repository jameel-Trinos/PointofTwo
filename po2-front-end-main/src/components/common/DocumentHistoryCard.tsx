import { StatusStyles } from "@/data/common";
import React from "react";
import { useNavigate } from "react-router-dom";

interface Props {
  title: string;
  status: keyof typeof StatusStyles;
  date: string;
}

const DocumentHistoryCard: React.FC<Props> = ({ title, status, date }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    // You can use a real `id` instead of title if available
    navigate(`/document/${encodeURIComponent(title)}`);
  };
  return (
    <div
      onClick={handleClick}
      className="bg-[#F9F9F9] rounded-2xl p-6 w-full h-40 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
    >
      <div>
        <h2 className="text-[16px] font-semibold text-[#111827] leading-snug mb-3 line-clamp-2">
          {title}
        </h2>
        <span
          className={`text-xs px-3 py-1 rounded-full font-medium ${StatusStyles[status]}`}
        >
          {status}
        </span>
      </div>
      <p className="text-[12px] text-gray-500 font-medium">
        Received on: {date}
      </p>
    </div>
  );
};

export default DocumentHistoryCard;
