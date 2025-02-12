import { ReactNode } from "react";
import { cn } from "@/lib/utils.ts";
import { ClassNameValue } from "tailwind-merge";

const DashboardCard = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: ClassNameValue;
}) => {
  return (
    <div
      className={cn(
        "flex w-full flex-col items-start justify-center gap-2 rounded-lg border border-neutral-300/80 bg-gradient-to-t from-white/80 to-white p-2 opacity-80 transition-all hover:opacity-100",
        className,
      )}
    >
      {children}
    </div>
  );
};

export default DashboardCard;
