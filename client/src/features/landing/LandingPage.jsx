import React from 'react';
import { Navbar } from '../../components/Navbar.jsx';
import { useLandingNavigation } from './useLandingNavigation.js';
import { LandingIntroSlide } from './LandingIntroSlide.jsx';
import { LandingHowItWorksSlide } from './LandingHowItWorksSlide.jsx';
import { LandingAboutSlide } from './LandingAboutSlide.jsx';

const SLIDE_TABS = [
  { id: 0, label: 'Intro' },
  { id: 1, label: 'How It Works' },
  { id: 2, label: 'About' },
];

export function LandingPage({
  modalOpen = false,
  onOpenAuth,
  onOpenProfile,
  onOpenMyApplications,
  onOpenMessages,
  onOpenAdmin,
  onLogout,
}) {
  const {
    landingSlide,
    goToSlide,
    prefersReducedMotion,
    isUnder900,
    diamondRef,
  } = useLandingNavigation({ active: true, modalOpen });

  return (
    <>
      <div
        ref={diamondRef}
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          width: '44px',
          height: '44px',
          border: '2px solid #1F4FE0',
          pointerEvents: 'none',
          zIndex: 99,
          transform: 'translate(-50%, -50%) rotate(45deg) scale(0)',
          opacity: 0,
        }}
        aria-hidden="true"
      />

      <Navbar
        currentUser={null}
        onOpenAuth={onOpenAuth}
        onOpenProfile={onOpenProfile}
        onOpenMyApplications={onOpenMyApplications}
        onOpenMessages={onOpenMessages}
        onOpenAdmin={onOpenAdmin}
        onNavigateToLink={() => onOpenMessages?.()}
        onLogout={onLogout}
      />

      <main
        id="main-content"
        role="main"
        style={{
          width: '100vw',
          maxWidth: '100vw',
          height: 'calc(100vh - 124px)',
          overflow: 'hidden',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            width: '300%',
            height: '100%',
            transform: `translateX(-${landingSlide * (100 / 3)}%)`,
            transition: prefersReducedMotion ? 'none' : 'transform 0.85s cubic-bezier(.77, 0, .18, 1)',
          }}
        >
          <LandingIntroSlide
            isActive={landingSlide === 0}
            isUnder900={isUnder900}
            prefersReducedMotion={prefersReducedMotion}
            onOpenSignup={() => onOpenAuth?.('signup')}
          />
          <LandingHowItWorksSlide
            isActive={landingSlide === 1}
            isUnder900={isUnder900}
            prefersReducedMotion={prefersReducedMotion}
          />
          <LandingAboutSlide
            isActive={landingSlide === 2}
            isUnder900={isUnder900}
            prefersReducedMotion={prefersReducedMotion}
            onOpenSignup={() => onOpenAuth?.('signup')}
            onOpenLogin={() => onOpenAuth?.('login')}
          />
        </div>
      </main>

      <nav
        aria-label="Section navigation"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '64px',
          background: '#F6F8FB',
          borderTop: '1.5px solid #0F1B33',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 60,
          padding: '0 1rem',
          boxShadow: '0 -2px 6px rgba(15, 27, 51, 0.04)',
        }}
      >
        <div
          role="tablist"
          style={{
            display: 'flex',
            alignItems: 'center',
            background: '#FFFFFF',
            border: '1.5px solid #0F1B33',
            boxShadow: '2px 2px 0px #0F1B33',
            padding: '3px',
            gap: '4px',
          }}
        >
          {SLIDE_TABS.map((m) => {
            const isActive = landingSlide === m.id;
            return (
              <button
                key={m.id}
                role="tab"
                aria-selected={isActive}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => goToSlide(m.id, true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 16px',
                  border: 'none',
                  background: isActive ? '#0F1B33' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#0F1B33',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.82rem',
                  fontWeight: isActive ? 800 : 600,
                  cursor: 'pointer',
                  transition: prefersReducedMotion ? 'none' : 'background 0.15s ease, color 0.15s ease',
                }}
              >
                <span style={{ fontSize: '0.78rem', color: isActive ? '#38BDF8' : '#5A6B87', fontFamily: 'var(--font-mono)' }}>
                  {isActive ? '◆' : '◇'}
                </span>
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
