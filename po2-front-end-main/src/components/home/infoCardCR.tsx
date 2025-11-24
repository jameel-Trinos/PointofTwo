import React from "react";

interface InfoCardProps {
  icon: React.ReactNode;
  count: number | string;
  label: string;
}

export default function InfoCard({ icon, count, label }: InfoCardProps) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm w-full">
      {/* count on the left, icon on the far right */}
      <div className="flex items-center justify-between">
        <p className="text-2xl font-semibold">{count}</p>
        <span className="text-3xl ">{icon}</span>
      </div>

      <p className=" text-gray-600 mt-4 text-xs">{label}</p>
    </div>
  );
}
