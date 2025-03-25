import { Button } from "@/components/ui/button.tsx";
import { RefreshCcw } from "lucide-react";

interface FallbackProps {
  error: Error;
  resetErrorBoundary: () => void;
}

export default function Fallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <pre
      role={"alert"}
      className={
        "relative flex h-full w-full grow flex-col items-center justify-start gap-1 truncate overflow-auto rounded-md border bg-neutral-100 px-3 py-2 font-mono text-sm text-wrap text-rose-500 dark:bg-neutral-950 dark:text-rose-400"
      }
    >
      {error.message}
      <br />
      {error.stack}
      <Button
        onClick={resetErrorBoundary}
        className={
          "absolute top-1 right-1 flex items-center justify-center text-sm"
        }
        size={"sm"}
        variant={"link"}
      >
        <RefreshCcw className={"size-3"} />
      </Button>
    </pre>
  );
}
