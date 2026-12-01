import HeroSection from "./hero/hero-section";
import LoginForm from "./login-form/login-form";

const HomePage = () => {
  return (
    <main className="grid min-h-[calc(100vh-4rem)] w-full grid-cols-1 bg-background lg:grid-cols-2">
      <HeroSection />
      <section className="flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <LoginForm />
      </section>
    </main>
  );
};

export default HomePage;
