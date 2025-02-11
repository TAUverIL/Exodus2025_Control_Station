import StatusIndicator from "@/components/ui/status-indicator.tsx";
import { STATUS } from "@/lib/constants.ts";
import Time from "@/components/ui/time.tsx";

const Footer = () => {
  return (
    <footer
      className={
        "flex h-8 w-full flex-row items-center justify-between border border-t border-neutral-300 bg-gradient-to-t from-neutral-300 to-neutral-300/50 px-3 font-mono text-neutral-800"
      }
    >
      <section>
        <StatusIndicator status={STATUS.ONLINE} />
      </section>
      <section>
        <Time />
      </section>
    </footer>
  );
};

export default Footer;
