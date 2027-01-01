import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { contact } from '../data/contactData';

const Hero = () => {
  const scrollTo = (id) => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <section id="hero" className="editorial-hero">
      <div className="editorial-hero-inner">
        <div className="editorial-copy">
          <p className="editorial-eyebrow"><span className="eyebrow-line" /> DEVOPS ENGINEER · AWS CLOUD INFRASTRUCTURE · PRODUCTION RELIABILITY</p>
          <h1 className="editorial-name">Jeni<br /><span>Patel.</span></h1>
          <p className="editorial-lead">Engineering reliable AWS infrastructure.<br />Automating delivery. Improving production operations.</p>
          <p className="editorial-summary">
            9+ years across IT infrastructure, networking and Linux, with hands-on
            experience in AWS cloud operations, infrastructure automation and CI/CD engineering.
          </p>
          <div className="editorial-actions">
            <button className="btn-primary" onClick={() => scrollTo('experience')}>Explore my experience <ArrowUpRight size={17} /></button>
            <button className="btn-outline" onClick={() => scrollTo('projects')}>View projects <ArrowDownRight size={17} /></button>
          </div>
          <div className="editorial-socials" aria-label="Social profiles">
            <a href={contact.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GithubIcon size={19} /></a>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedinIcon size={19} /></a>
          </div>
          <div className="editorial-proof">
            <div><strong>9+</strong><span>Years in IT</span></div>
            <div><strong>AWS</strong><span>Cloud operations</span></div>
            <div><strong>CI/CD</strong><span>Build &amp; delivery</span></div>
          </div>
        </div>
        <div className="editorial-portrait-wrap">
          <div className="portrait-frame">
            <img src="/jeni-headshot.webp" alt="Portrait of Jeni Patel" width="640" height="640" fetchPriority="high" decoding="async" />
          </div>
          <div className="portrait-caption"><span>INFRASTRUCTURE · AUTOMATION · OPERATIONS</span><span>BASED IN INDIA</span></div>
          <div className="portrait-index" aria-hidden="true">01 / 06</div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
