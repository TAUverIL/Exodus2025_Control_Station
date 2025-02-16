import { ReactNode, useState } from "react";
import { cn } from "@/lib/utils.ts";
import { ClassNameValue } from "tailwind-merge";
import { LayoutGroup, motion } from "motion/react";

const DashboardCard = ({
  children,
  header,
  className,
}: {
  children: ReactNode;
  header?: ReactNode;
  className?: ClassNameValue;
}) => {
  const [showChildren, setShowChildren] = useState(true);

  return (
    <LayoutGroup>
      <motion.div
        layout={"position"}
        className={cn(
          "flex w-full flex-col items-start justify-start rounded-lg border border-neutral-300/80 bg-gradient-to-t from-white/80 to-white p-2 opacity-90 transition-all hover:opacity-100",
          className,
          showChildren ? "gap-2" : "h-fit",
        )}
      >
        <div
          className={"w-full cursor-pointer hover:*:text-zinc-900"}
          onClick={() => setShowChildren(!showChildren)}
        >
          {header}
        </div>
        <div
          className={cn(
            showChildren ? "flex h-full max-h-full w-full" : "hidden",
          )}
        >
          {children}
        </div>
      </motion.div>
    </LayoutGroup>
  );
};

export default DashboardCard;
