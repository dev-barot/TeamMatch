import { useState, useEffect, useRef } from 'react';

const SLIDE_HASHES = ['#intro', '#how', '#about'];

function getInitialSlide() {
  if (typeof window === 'undefined') return 0;
  const h = window.location.hash.toLowerCase();
  if (h === '#how') return 1;
  if (h === '#about') return 2;
  return 0;
}

/**
 * Coordinates the 3-slide public landing showcase (#intro, #how, #about):
 * URL hash synchronization, wheel/touch/keyboard slide switching,
 * responsive breakpoint (<900px), and reduced-motion preferences.
 */
export function useLandingNavigation({ active = true, modalOpen = false } = {}) {
  const [landingSlide, setLandingSlide] = useState(getInitialSlide);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => (
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  ));
  const [isUnder900, setIsUnder900] = useState(() => (
    typeof window !== 'undefined' ? window.innerWidth < 900 : false
  ));

  const diamondRef = useRef(null);
  const prevSlideRef = useRef(landingSlide);
  const currentSlideRef = useRef(landingSlide);
  const scrollLockRef = useRef(false);
  const lastScrollTimestampRef = useRef(0);

  useEffect(() => {
    currentSlideRef.current = landingSlide;
  }, [landingSlide]);

  const goToSlide = (nextIndex, force = false) => {
    if (nextIndex < 0 || nextIndex > 2) return;
    if (nextIndex === currentSlideRef.current && !force) return;

    const now = Date.now();
    if (!force && (scrollLockRef.current || (now - lastScrollTimestampRef.current < 950))) {
      return;
    }

    scrollLockRef.current = true;
    lastScrollTimestampRef.current = now;
    currentSlideRef.current = nextIndex;
    setLandingSlide(nextIndex);

    setTimeout(() => {
      scrollLockRef.current = false;
    }, 950);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => setIsUnder900(window.innerWidth < 900);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (!active) return;
    if (prevSlideRef.current !== landingSlide) {
      if (diamondRef.current && typeof diamondRef.current.animate === 'function' && !prefersReducedMotion) {
        diamondRef.current.animate(
          [
            { transform: 'translate(-50%, -50%) rotate(45deg) scale(0)', opacity: 1 },
            { transform: 'translate(-50%, -50%) rotate(45deg) scale(45)', opacity: 0 },
          ],
          {
            duration: 850,
            easing: 'cubic-bezier(.77, 0, .18, 1)',
            fill: 'forwards',
          },
        );
      }
      prevSlideRef.current = landingSlide;
    }
  }, [landingSlide, prefersReducedMotion, active]);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    if (window.location.hash !== SLIDE_HASHES[landingSlide]) {
      history.replaceState(null, '', SLIDE_HASHES[landingSlide]);
    }
  }, [landingSlide, active]);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const handleHashChange = () => {
      const h = window.location.hash.toLowerCase();
      if (h === '#how') goToSlide(1, true);
      else if (h === '#about') goToSlide(2, true);
      else goToSlide(0, true);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [active]);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;

    const handleWheel = (e) => {
      if (modalOpen || isUnder900) return;

      const absY = Math.abs(e.deltaY);
      const absX = Math.abs(e.deltaX);
      const primaryDelta = absY >= absX ? e.deltaY : e.deltaX;
      if (Math.abs(primaryDelta) < 18) return;

      e.preventDefault();

      const now = Date.now();
      if (scrollLockRef.current || (now - lastScrollTimestampRef.current < 950)) {
        return;
      }

      const cur = currentSlideRef.current;
      if (primaryDelta > 0 && cur < 2) {
        goToSlide(cur + 1);
      } else if (primaryDelta < 0 && cur > 0) {
        goToSlide(cur - 1);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [active, modalOpen, isUnder900]);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    let touchStartX = 0;
    let touchStartY = 0;

    const handleTouchStart = (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchEnd = (e) => {
      if (modalOpen) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (absX < 40 && absY < 40) return;

      const now = Date.now();
      if (scrollLockRef.current || (now - lastScrollTimestampRef.current < 950)) return;

      const cur = currentSlideRef.current;
      const isForward = absY >= absX ? dy < 0 : dx < 0;
      if (isForward && cur < 2) goToSlide(cur + 1);
      else if (!isForward && cur > 0) goToSlide(cur - 1);
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [active, modalOpen]);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (modalOpen) return;

      const now = Date.now();
      if (scrollLockRef.current || (now - lastScrollTimestampRef.current < 950)) return;

      const cur = currentSlideRef.current;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        if (cur < 2) goToSlide(cur + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (cur > 0) goToSlide(cur - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, modalOpen]);

  return {
    landingSlide,
    goToSlide,
    prefersReducedMotion,
    isUnder900,
    diamondRef,
  };
}
