import { useEffect, useRef, useState } from 'react';

const DeferredSection = ({ children, fallbackHeight = '320px' }) => {
  const containerRef = useRef(null);
  const [shouldRender, setShouldRender] = useState(
    () => typeof IntersectionObserver === 'undefined' || (typeof window !== 'undefined' && Boolean(window.location.hash))
  );

  useEffect(() => {
    if (shouldRender) return undefined;

    const handleHashChange = () => {
      if (window.location.hash) {
        setShouldRender(true);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [shouldRender]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || shouldRender || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldRender(true);
        observer.disconnect();
      }
    }, { rootMargin: '300px 0px' });

    observer.observe(container);
    return () => observer.disconnect();
  }, [shouldRender]);

  return (
    <div ref={containerRef}>
      {shouldRender ? children : <div aria-hidden="true" style={{ minHeight: fallbackHeight }} />}
    </div>
  );
};

export default DeferredSection;
