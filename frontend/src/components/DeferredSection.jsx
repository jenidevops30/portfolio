import { useEffect, useRef, useState } from 'react';

const DeferredSection = ({ children, fallbackHeight = '320px' }) => {
  const containerRef = useRef(null);
  const [shouldRender, setShouldRender] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    if (!('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldRender(true);
        observer.disconnect();
      }
    }, { rootMargin: '800px 0px' });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef}>
      {shouldRender ? children : <div aria-hidden="true" style={{ minHeight: fallbackHeight }} />}
    </div>
  );
};

export default DeferredSection;
