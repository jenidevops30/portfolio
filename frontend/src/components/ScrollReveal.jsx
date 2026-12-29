import { useEffect } from 'react';

const SELECTORS = [
  '.section-label',
  '.section-title',
  '.section-intro',
  '.about-intro-grid',
  '.about-principles > *',
  '.timeline > *',
  '.skill-group',
  '.projects-grid > *',
  '.arch-card',
  '.recognition-grid > *',
  '.contact-card',
  '.writing-topic-card',
  '.blog-empty-state',
];

const ScrollReveal = () => {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const selector = SELECTORS.join(',');
    const seen = new WeakSet();

    const observer = !reduceMotion && 'IntersectionObserver' in window
      ? new IntersectionObserver((entries, currentObserver) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
              entry.target.classList.add('is-revealed');
              currentObserver.unobserve(entry.target);
            }
          });
        }, {
          threshold: 0.08,
          rootMargin: '0px 0px -32px 0px',
        })
      : null;

    const registerElements = () => {
      const elements = document.querySelectorAll(selector);
      elements.forEach((element, index) => {
        if (seen.has(element)) return;
        seen.add(element);

        if (!observer) {
          element.classList.add('is-revealed');
          return;
        }

        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
          element.classList.add('is-revealed');
          return;
        }

        element.classList.add('reveal-on-scroll');
        element.style.setProperty('--reveal-delay', `${Math.min(index % 5, 4) * 75}ms`);
        observer.observe(element);
      });
    };

    registerElements();

    const target = document.getElementById('main-content') || document.body;
    const mutationObserver = new MutationObserver(registerElements);
    mutationObserver.observe(target, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      observer?.disconnect();
    };
  }, []);

  return null;
};

export default ScrollReveal;
