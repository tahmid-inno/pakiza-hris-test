import HeroStats from "./hero-stats";

const HeroSection = () => {
  return (
    <section className="relative flex min-h-105 w-full flex-col justify-between border overflow-hidden bg-background px-8 py-14 sm:px-12 lg:min-h-[calc(100vh-4rem)] lg:px-16 xl:px-20">

      <div className="relative z-10 max-w-xl">
        <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem]">
          <span className="block">Workforce</span>
          <span className="block">Intelligence,</span>
          <span className="block text-primary">
            Reimagined.
          </span>
        </h1>

        <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          An enterprise HR command center that transforms how organizations
          manage people, performance, and potential.
        </p>

      </div>
        <HeroStats />
    </section>
  );
};

export default HeroSection;
