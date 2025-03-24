import Footer from "@/sections/Footer";
import Header from "@/sections/Header";
import Dashboard from "@/sections/Dashboard";
import { Toaster } from "@/components/ui/sonner";

function App() {
  return (
    <main
      className={
        "flex h-[100vh] w-[100vw] flex-col items-center justify-center overflow-hidden bg-neutral-50 selection:bg-blue-500/30 dark:bg-neutral-950"
      }
    >
      <Header />
      <Dashboard />
      <Footer />
      <Toaster offset={8} />
    </main>
  );
}

export default App;
