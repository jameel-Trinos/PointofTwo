import React from "react";

interface EmailInputProps {
  id?: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const EmailInput: React.FC<EmailInputProps> = ({ id = "email", value, onChange }) => {
  return (
    <div className="max-w-[420px] w-full">
      <label htmlFor={id} className="dm-caption block text-sm mb-4 font-medium text-gray-700">
        Work e-mail address
      </label>
      <input
        type="email"
        id={id}
        value={value}
        onChange={onChange}
        placeholder="Enter your work e-mail address"
        className="mt-1 h-12 w-full px-4 2xl:h-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500"
      />
    </div>
  );
};

export default EmailInput;
