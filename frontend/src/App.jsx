import { lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import DeferredSection from './components/DeferredSection';
import Footer from './components/Footer';
import ScrollReveal from './components/ScrollReveal';
import SectionErrorBoundary from './components/SectionErrorBoundary';
import './App.css';

const About = lazy(() => import('./components/About'));
const ExperienceSection = lazy(() => import('./components/ExperienceSection'));
const Architecture = lazy(() => import('./components/Architecture'));
const SkillsSection = lazy(() => import('./components/SkillsSection'));
const ProjectsSection = lazy(() => import('./components/ProjectsSection'));
const Blog = lazy(() => import('./components/Blog'));
const RecognitionSection = lazy(() => import('./components/RecognitionSection'));
const Contact = lazy(() => import('./components/Contact'));

const SectionFallback = ({ label }) => (
  <div className="section-loading" role="status" aria-label={`Loading ${label}`} />
);

function App() {
  return (
    <div className="App">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar />
      <ScrollReveal />
      <main id="main-content">
        <Hero />
        <SectionErrorBoundary>
          <DeferredSection fallbackHeight="420px">
            <Suspense fallback={<SectionFallback label="about section" />}>
              <About />
            </Suspense>
          </DeferredSection>
        </SectionErrorBoundary>

        <SectionErrorBoundary>
          <DeferredSection fallbackHeight="520px">
            <Suspense fallback={<SectionFallback label="experience section" />}>
              <ExperienceSection />
            </Suspense>
          </DeferredSection>
        </SectionErrorBoundary>

        <SectionErrorBoundary>
          <DeferredSection fallbackHeight="520px">
            <Suspense fallback={<SectionFallback label="architecture section" />}>
              <Architecture />
            </Suspense>
          </DeferredSection>
        </SectionErrorBoundary>

        <SectionErrorBoundary>
          <DeferredSection fallbackHeight="420px">
            <Suspense fallback={<SectionFallback label="skills section" />}>
              <SkillsSection />
            </Suspense>
          </DeferredSection>
        </SectionErrorBoundary>

        <SectionErrorBoundary>
          <DeferredSection fallbackHeight="900px">
            <Suspense fallback={<SectionFallback label="projects section" />}>
              <ProjectsSection />
            </Suspense>
          </DeferredSection>
        </SectionErrorBoundary>

        <SectionErrorBoundary>
          <DeferredSection fallbackHeight="360px">
            <Suspense fallback={<SectionFallback label="blog section" />}>
              <Blog />
            </Suspense>
          </DeferredSection>
        </SectionErrorBoundary>

        <SectionErrorBoundary>
          <DeferredSection fallbackHeight="420px">
            <Suspense fallback={<SectionFallback label="awards and certifications section" />}>
              <RecognitionSection />
            </Suspense>
          </DeferredSection>
        </SectionErrorBoundary>

        <SectionErrorBoundary>
          <DeferredSection fallbackHeight="320px">
            <Suspense fallback={<SectionFallback label="contact section" />}>
              <Contact />
            </Suspense>
          </DeferredSection>
        </SectionErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}

export default App;
