import { useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname, search, key } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      const previousValue = window.history.scrollRestoration;
      window.history.scrollRestoration = 'manual';

      return () => {
        window.history.scrollRestoration = previousValue;
      };
    }

    return undefined;
  }, []);

  useLayoutEffect(() => {
    const forceScrollTop = () => {
      window.scrollTo(0, 0);
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    forceScrollTop();

    const animationFrameOne = window.requestAnimationFrame(() => {
      forceScrollTop();
      window.setTimeout(forceScrollTop, 0);
      window.setTimeout(forceScrollTop, 60);
      window.setTimeout(forceScrollTop, 180);
    });

    return () => {
      window.cancelAnimationFrame(animationFrameOne);
    };
  }, [pathname, search, key]);

  return null;
};

export default ScrollToTop;
