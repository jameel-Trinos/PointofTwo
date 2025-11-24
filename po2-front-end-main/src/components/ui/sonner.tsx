import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-center" // 👈 sets toast position to top center
      className="toaster group"
      toastOptions={{
        duration: 5000,
        classNames: {
          toast:
            "flex items-start gap-3 bg-white rounded-lg p-4 shadow-md text-sm border-b-4",
          title: "text-sm font-semibold text-black",
          description: "text-xs text-gray-600",
          actionButton: "bg-green-500 text-white",
          cancelButton: "text-gray-500",
        },
        style: {
          background: "#fff",
          border: "1px solid #e0e0e0",
          borderRadius: "0.75rem",
          padding: "1rem",
          boxShadow: "0 4px 10px rgba(0, 0, 0, 0.05)",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
