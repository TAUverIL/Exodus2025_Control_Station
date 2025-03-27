import { ReactNode } from "react";
import { cn } from "@/lib/utils.ts";
import { ClassNameValue } from "tailwind-merge";
import { LayoutGroup, motion } from "motion/react";

const DashboardCard = ({
  children,
  header,
  className,
  name,
}: {
  children: ReactNode;
  header?: ReactNode;
  className?: ClassNameValue;
  name: string;
}) => {
  return (
    <LayoutGroup>
      <motion.div
        layout={"position"}
        className={cn(
          "flex h-full max-h-full w-full flex-col items-start justify-start gap-2 overflow-hidden rounded-lg border border-neutral-300/80 bg-gradient-to-t from-white/80 to-white p-2 opacity-90 transition-all hover:opacity-100 dark:border-neutral-700/80 dark:from-neutral-900/80 dark:to-neutral-900",
          className,
        )}
      >
        <div
          id={name + "-header"}
          className={
            "w-full cursor-grab hover:*:text-neutral-900 dark:hover:*:text-neutral-100"
          }
        >
          {header}
        </div>
        <div className={"h-full max-h-full w-full overflow-hidden"}>
          {children}
        </div>
      </motion.div>
    </LayoutGroup>
  );
};

export default DashboardCard;
