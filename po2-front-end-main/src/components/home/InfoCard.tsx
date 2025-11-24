import React from "react";

interface InfoCardProps {
  icon: React.ReactNode;
  count: number | string;
  label: string;
}

export default function InfoCard({ icon, count, label }: InfoCardProps) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm flex items-center gap-3 w-full">
      <div className="text-3xl text-bold">{icon}</div>
      <div>
        <p className="text-2xl font-semibold">{count}</p>
        <p className="text-sm  text-gray-600">{label}</p>
      </div>
    </div>
  );
}
