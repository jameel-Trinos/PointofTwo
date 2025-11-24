import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-gray-200 animate-pulse rounded-md h-6", className)}
      style={{ backgroundColor: "#E5E7EB" }}
      {...props}
    />
  );
}

export { Skeleton };
