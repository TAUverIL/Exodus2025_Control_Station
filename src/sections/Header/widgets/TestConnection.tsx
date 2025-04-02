import { LucideCheck, LucideLoaderCircle, LucideSignal } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";

const TestConnectionButton = () => {
  const [isTesting, setIsTesting] = useState(false);
  const [successful, setSuccessful] = useState(false);
  const handleTestConnection = () => {
    setIsTesting(true);

    const promise = () =>
      new Promise((resolve) =>
        setTimeout(() => {
          setIsTesting(false);
          setSuccessful(true);
          resolve({ name: "Test Connection" });
        }, 1000),
      );

    toast.promise(promise, {
      loading: "Testing connection...",
      success: "Connection successful!",
      error: "Connection failed!",
      duration: 2000,
    });
  };

  useEffect(() => {
    if (successful) {
      setTimeout(() => {
        setSuccessful(false);
      }, 2000);
    }
  }, [successful]);

  return (
    <motion.div layout>
      <AnimatePresence mode={"popLayout"}>
        <Button
          className={
            "overflow-hidden @max-3xl/header:px-2 @max-3xl/header:text-[0px] [&>div]:transition-all [&>div]:@max-3xl/header:gap-0"
          }
          variant={successful ? "success" : "main"}
          disabled={isTesting || successful}
          onClick={handleTestConnection}
        >
          <motion.div
            className={"flex flex-row items-center gap-2"}
            layout
            transition={{
              type: "spring",
              visualDuration: 0.4,
              bounce: 0.3,
            }}
            initial={{ y: 2, opacity: 0, filter: "blur(2px)" }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: 2, opacity: 0, filter: "blur(2px)" }}
            key={successful ? "success" : isTesting ? "loading" : "idle"}
          >
            {successful ? (
              <LucideCheck />
            ) : isTesting ? (
              <LucideLoaderCircle className={"animate-spin"} />
            ) : (
              <LucideSignal />
            )}
            {isTesting
              ? "Testing..."
              : successful
                ? "Success!"
                : "Test Connection"}
          </motion.div>
        </Button>
      </AnimatePresence>
    </motion.div>
  );
};

export default TestConnectionButton;
