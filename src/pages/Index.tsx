import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { PROFILE } from "@/data/profile";
import Shell from "@/components/site/Shell";
import Board from "@/components/site/Board";
import Circuit from "@/components/site/Circuit";
import Decode from "@/components/site/Decode";
import Projects from "@/components/site/Projects";
import Experience from "@/components/site/Experience";
import Toolbox from "@/components/site/Toolbox";
import Writing from "@/components/site/Writing";
import Contact from "@/components/site/Contact";

const Terminal = lazy(() => import("@/components/site/Terminal"));

const Index = () => {
  const [terminal, setTerminal] = useState(false);
  const close = useCallback(() => setTerminal(false), []);

  useEffect(() => {
    document.title = "Ricky, cybersecurity engineer and full-stack developer";
  }, []);

  return (
    <Shell onTerminal={() => setTerminal(true)}>
      <section className="hero" aria-labelledby="hero-title">
        <Circuit />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1 id="hero-title"><Decode text="Ricky builds and breaks software, networks and circuits." /></h1>
            <p>
              Cybersecurity engineer and full-stack developer in Chennai, Tamil Nadu, with SOC and penetration-testing
              experience and a bench full of Raspberry Pi, ESP32 and Arduino builds.
            </p>
            <div className="hero-actions">
              <a className="btn btn-red" href="#work">See the work</a>
              <a className="btn btn-line" href={PROFILE.resume} target="_blank" rel="noopener noreferrer">Open résumé</a>
            </div>
          </div>
          <Board />
        </div>
      </section>
      <Projects />
      <Experience />
      <Toolbox />
      <Writing />
      <Contact />
      {terminal && (
        <Suspense fallback={null}>
          <Terminal onClose={close} />
        </Suspense>
      )}
    </Shell>
  );
};

export default Index;
