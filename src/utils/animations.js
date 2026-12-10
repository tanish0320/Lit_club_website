import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

// Check if user prefers reduced motion
export const prefersReducedMotion = () => {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

// Initialize Lenis Smooth Scroll
export const initSmoothScroll = () => {
  if (prefersReducedMotion()) return null;

  try {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5
    });

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const originalDestroy = lenis.destroy.bind(lenis);
    lenis.destroy = () => {
      gsap.ticker.remove(onTick);
      originalDestroy();
    };

    return lenis;
  } catch (e) {
    console.warn('Smooth scroll init warning:', e);
    return null;
  }
};

// Page Load Hero Animation Sequence (1-1.5s)
export const animateHeroSequence = () => {
  if (prefersReducedMotion()) return;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.fromTo('header', 
    { y: -80, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.6 }
  )
  .fromTo('.hero-overline', 
    { y: 20, opacity: 0, scale: 0.9 }, 
    { y: 0, opacity: 1, scale: 1, duration: 0.4 }, 
    '-=0.3'
  )
  .fromTo('.hero-title-word', 
    { y: 35, opacity: 0, rotate: -2 }, 
    { y: 0, opacity: 1, rotate: 0, duration: 0.5, stagger: 0.1 }, 
    '-=0.2'
  )
  .fromTo('.hero-subtitle', 
    { opacity: 0, y: 15 }, 
    { opacity: 1, y: 0, duration: 0.4 }, 
    '-=0.2'
  )
  .fromTo('.hero-sticker', 
    { scale: 0, rotate: -15, opacity: 0 }, 
    { scale: 1, rotate: (i) => (i % 2 === 0 ? 4 : -6), opacity: 1, duration: 0.4, stagger: 0.08, ease: 'back.out(1.7)' }, 
    '-=0.3'
  )
  .fromTo('.hero-sandbox', 
    { y: 30, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.5 }, 
    '-=0.2'
  );
};

// Scroll Choreography Setup
export const setupScrollAnimations = () => {
  if (prefersReducedMotion()) return;

  // Kinetic Manifesto Words
  const manifestoLines = document.querySelectorAll('.manifesto-line');
  manifestoLines.forEach((line, index) => {
    gsap.fromTo(line, 
      { opacity: 0, x: index % 2 === 0 ? -40 : 40 }, 
      {
        opacity: 1,
        x: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: line,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  // Tilted Event Posters Entry
  const posters = document.querySelectorAll('.event-poster-card');
  posters.forEach((poster, i) => {
    const baseRotate = (i % 3 === 0 ? -3 : (i % 3 === 1 ? 2 : -1));
    gsap.fromTo(poster, 
      { opacity: 0, y: 50, rotate: baseRotate * 2 }, 
      {
        opacity: 1,
        y: 0,
        rotate: baseRotate,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: poster,
          start: 'top 88%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  // Sticky Notes Board
  const notes = document.querySelectorAll('.sticky-note-card');
  notes.forEach((note) => {
    gsap.fromTo(note, 
      { opacity: 0, scale: 0.9, y: 30 }, 
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.5,
        ease: 'back.out(1.5)',
        scrollTrigger: {
          trigger: note,
          start: 'top 90%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });
};

// Desktop Cursor Sub-Influence on Floating Decorators
export const setupCursorInfluence = () => {
  if (prefersReducedMotion() || window.innerWidth < 1024) return;

  const floaters = document.querySelectorAll('.cursor-float');
  if (!floaters.length) return;

  const handleMouseMove = (e) => {
    const { clientX, clientY } = e;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const moveX = (clientX - centerX) / 50;
    const moveY = (clientY - centerY) / 50;

    floaters.forEach((el, index) => {
      const factor = (index % 3 + 1) * 0.4;
      gsap.to(el, {
        x: moveX * factor,
        y: moveY * factor,
        duration: 0.5,
        ease: 'power1.out'
      });
    });
  };

  window.addEventListener('mousemove', handleMouseMove);
  return () => window.removeEventListener('mousemove', handleMouseMove);
};
