import Footer from "@/sections/Footer";
import Header from "@/sections/Header";
import Dashboard from "@/sections/Dashboard";

function App() {
  return (
    <main
      className={
        "flex h-[100vh] w-[100vw] flex-col items-center justify-center bg-zinc-50"
      }
    >
      <Header />
      <Dashboard />
      <Footer />
    </main>
  );
}

export default App;
