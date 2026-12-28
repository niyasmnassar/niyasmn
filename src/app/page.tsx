import Navbar from "../components/Layout/Navbar";
import Hero from "../components/Sections/Hero";
import About from "../components/Sections/About";
import Experience from "../components/Sections/Experience";
import Projects from "../components/Sections/Projects";
import Skills from "../components/Sections/Skills";
import Contact from "../components/Sections/Contact";
import Footer from "../components/Layout/Footer";
import ParallaxSection from "../components/Ui/ParallaxSection";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-transparent">
      <Navbar />
      <Hero />
      <ParallaxSection speed={0.04}>
      <About />
      </ParallaxSection>
      <ParallaxSection speed={0.03}>
      <Experience />
      </ParallaxSection>

      <ParallaxSection speed={0.05}>
      <Projects />
      </ParallaxSection>
      <ParallaxSection speed={-0.04}>  
      <Skills />
      </ParallaxSection>
      <ParallaxSection speed={0.02}>
      <Contact />
      </ParallaxSection>
      <Footer />
      
    </main>
  );
}