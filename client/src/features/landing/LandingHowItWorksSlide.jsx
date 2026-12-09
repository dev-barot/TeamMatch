import React from 'react';

export function LandingHowItWorksSlide({ isActive, isUnder900, prefersReducedMotion }) {
  return (
    <section
      id="how"
      aria-label="How it works"
      style={{
        width: '33.333333%',
        height: '100%',
        flexShrink: 0,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(1rem, 2.5vw, 2.5rem)',
        opacity: isActive ? 1 : 0.25,
        transform: isActive ? 'scale(1)' : 'scale(0.92)',
        transition: prefersReducedMotion ? 'none' : 'transform 0.85s cubic-bezier(.77, 0, .18, 1), opacity 0.85s cubic-bezier(.77, 0, .18, 1)',
        overflowY: isUnder900 ? 'auto' : 'hidden',
      }}
    >
      <div style={{
        width: '100%',
        maxWidth: '1280px',
        display: 'grid',
        gridTemplateColumns: isUnder900 ? '1fr' : '1fr 1.35fr',
        gap: 'clamp(2rem, 3.5vw, 3.5rem)',
        alignItems: 'center',
      }}>
        <div style={{ textAlign: 'left' }}>
          <div className="stagger-in" style={{
            animationDelay: '0ms',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '4px 12px',
            border: '1.5px solid #0F1B33',
            background: '#FFFFFF',
            fontSize: '0.82rem',
            fontWeight: 700,
            color: '#0F1B33',
            marginBottom: '1.25rem',
            boxShadow: '1px 1px 0px rgba(15, 27, 51, 0.08)',
          }}>
            <span style={{ color: '#F59E0B', fontSize: '0.72rem' }}>◆</span>
            <span>02. HOW IT WORKS</span>
          </div>

          <h2 className="stagger-in" style={{
            animationDelay: '90ms',
            fontSize: 'clamp(2.1rem, 3.4vw, 3.2rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.035em',
            color: '#0F1B33',
            marginBottom: '1rem',
          }}>
            Find the Right Team<br />
            or Get Matched<br />
            <span style={{ color: '#1F4FE0' }}>for Your Project.</span>
          </h2>

          <p className="stagger-in" style={{
            animationDelay: '180ms',
            fontSize: '0.98rem',
            color: '#5A6B87',
            lineHeight: 1.6,
            marginBottom: '1.75rem',
            maxWidth: '480px',
          }}>
            Whether you have a project idea or are looking for one, TeamMatch connects students through skills, compatibility, and shared goals.
          </p>

          <div className="stagger-in" style={{ animationDelay: '270ms', display: 'flex', alignItems: 'stretch', marginBottom: '2rem' }}>
            <div style={{ width: '3.5px', background: '#1F4FE0', borderRadius: '2px', marginRight: '12px' }} />
            <div>
              <div style={{ fontSize: '1.02rem', fontWeight: 800, color: '#0F1B33', lineHeight: 1.3 }}>Not Just a Match.</div>
              <div style={{ fontSize: '1.02rem', fontWeight: 800, color: '#0F1B33', lineHeight: 1.3 }}>A Match You Can Understand.</div>
            </div>
          </div>

          <div className="stagger-in" style={{ animationDelay: '360ms', display: 'flex', alignItems: 'center', gap: 'clamp(0.6rem, 1.2vw, 1.2rem)', flexWrap: isUnder900 ? 'wrap' : 'nowrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', flex: 1 }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#EFF6FF', border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '6px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
              </div>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0F1B33', lineHeight: 1.25 }}>
                <div>Skills & Role</div>
                <div>Compatibility</div>
              </div>
            </div>

            <div style={{ width: '1px', height: '36px', background: '#E2E8F0', flexShrink: 0 }} />

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', flex: 1 }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#EFF6FF', border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '6px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0F1B33', lineHeight: 1.25 }}>
                <div>Availability</div>
                <div>Alignment</div>
              </div>
            </div>

            <div style={{ width: '1px', height: '36px', background: '#E2E8F0', flexShrink: 0 }} />

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', flex: 1 }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#EFF6FF', border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '6px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0F1B33', lineHeight: 1.25 }}>
                <div>Working</div>
                <div>Style Fit</div>
              </div>
            </div>

            <div style={{ width: '1px', height: '36px', background: '#E2E8F0', flexShrink: 0 }} />

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', flex: 1 }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#FFFBEB', border: '1px solid #FDE68A', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '6px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="20" x2="18" y2="10" />
                  <line x1="12" y1="20" x2="12" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
              </div>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0F1B33', lineHeight: 1.25 }}>
                <div>Team</div>
                <div>Skill-Gap</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dual-Track Pathway Architecture */}
        <div className="stagger-in" style={{ animationDelay: '270ms', display: 'flex', alignItems: 'center', width: '100%', position: 'relative' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '18px', minWidth: 0 }}>
            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '6px', background: '#FFFBEB', border: '1px solid #FDE68A', color: '#B45309', fontSize: '0.78rem', fontWeight: 700 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#D97706">
                    <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                  </svg>
                  <span>Have a project?</span>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', padding: '4px 10px', borderRadius: '6px', background: '#F1F5F9', border: '1px solid #E2E8F0', color: '#D97706', fontSize: '0.78rem', fontWeight: 600 }}>
                  Find Teammates
                </div>
              </div>

              <div style={{ position: 'relative', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', boxShadow: '0 6px 18px -3px rgba(15, 23, 42, 0.04)', padding: '16px 18px', display: 'grid', gridTemplateColumns: '1fr auto 1fr auto 1fr', alignItems: 'center', gap: '10px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 800, color: '#D97706', background: '#FFFBEB', border: '1.5px solid #F59E0B', borderRadius: '4px', padding: '1px 5px' }}>01</span>
                    <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#0F172A' }}>Post Your Project</span>
                  </div>
                  <p style={{ fontSize: '0.72rem', color: '#64748B', lineHeight: 1.35, margin: 0 }}>Share your idea, skills and roles needed.</p>
                </div>
                <span style={{ color: '#94A3B8', fontSize: '1rem', fontWeight: 600 }}>→</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 800, color: '#D97706', background: '#FFFBEB', border: '1.5px solid #F59E0B', borderRadius: '4px', padding: '1px 5px' }}>02</span>
                    <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#0F172A' }}>Discover Matches</span>
                  </div>
                  <p style={{ fontSize: '0.72rem', color: '#64748B', lineHeight: 1.35, margin: 0 }}>Explore top-matched students based on requirements.</p>
                </div>
                <span style={{ color: '#94A3B8', fontSize: '1rem', fontWeight: 600 }}>→</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 800, color: '#D97706', background: '#FFFBEB', border: '1.5px solid #F59E0B', borderRadius: '4px', padding: '1px 5px' }}>03</span>
                    <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#0F172A' }}>Build Your Team</span>
                  </div>
                  <p style={{ fontSize: '0.72rem', color: '#64748B', lineHeight: 1.35, margin: 0 }}>Review candidates, send invitations and form your team.</p>
                </div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '6px', background: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1D4ED8', fontSize: '0.78rem', fontWeight: 700 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#2563EB">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                  </svg>
                  <span>Looking for a project?</span>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', padding: '4px 10px', borderRadius: '6px', background: '#F1F5F9', border: '1px solid #E2E8F0', color: '#2563EB', fontSize: '0.78rem', fontWeight: 600 }}>
                  Find a Project
                </div>
              </div>

              <div style={{ position: 'relative', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', boxShadow: '0 6px 18px -3px rgba(15, 23, 42, 0.04)', padding: '16px 18px', display: 'grid', gridTemplateColumns: '1fr auto 1fr auto 1fr', alignItems: 'center', gap: '10px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 800, color: '#2563EB', background: '#FFFFFF', border: '1.5px solid #2563EB', borderRadius: '4px', padding: '1px 5px' }}>01</span>
                    <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#0F172A' }}>Create Your Profile</span>
                  </div>
                  <p style={{ fontSize: '0.72rem', color: '#64748B', lineHeight: 1.35, margin: 0 }}>Showcase your skills, preferred role and availability.</p>
                </div>
                <span style={{ color: '#94A3B8', fontSize: '1rem', fontWeight: 600 }}>→</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 800, color: '#2563EB', background: '#FFFFFF', border: '1.5px solid #2563EB', borderRadius: '4px', padding: '1px 5px' }}>02</span>
                    <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#0F172A' }}>Explore Matches</span>
                  </div>
                  <p style={{ fontSize: '0.72rem', color: '#64748B', lineHeight: 1.35, margin: 0 }}>Discover projects that align with your skills and interests.</p>
                </div>
                <span style={{ color: '#94A3B8', fontSize: '1rem', fontWeight: 600 }}>→</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 800, color: '#2563EB', background: '#FFFFFF', border: '1.5px solid #2563EB', borderRadius: '4px', padding: '1px 5px' }}>03</span>
                    <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#0F172A' }}>Join a Team</span>
                  </div>
                  <p style={{ fontSize: '0.72rem', color: '#64748B', lineHeight: 1.35, margin: 0 }}>Apply to projects, connect with creators and become part of a team.</p>
                </div>
              </div>
            </div>
          </div>

          <div style={{ width: '46px', height: '240px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="46" height="240" viewBox="0 0 46 240" fill="none" style={{ width: '100%', height: '100%' }}>
              <path d="M 0 54 C 26 54, 24 120, 46 120" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M 0 186 C 26 186, 24 120, 46 120" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            </svg>
          </div>

          <div style={{ position: 'relative', width: '175px', flexShrink: 0 }}>
            <div style={{ position: 'absolute', bottom: '-8px', right: '-8px', width: '100%', height: '100%', background: '#1F4FE0', borderRadius: '16px', zIndex: 1 }} />
            <div style={{ position: 'absolute', top: '-6px', left: '-6px', width: '20px', height: '20px', borderTop: '3px solid #F59E0B', borderLeft: '3px solid #F59E0B', borderTopLeftRadius: '4px', zIndex: 4, pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '-14px', right: '-14px', width: '20px', height: '20px', borderBottom: '3px solid #2563EB', borderRight: '3px solid #2563EB', borderBottomRightRadius: '4px', zIndex: 4, pointerEvents: 'none' }} />
            <div style={{ position: 'relative', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '16px', padding: '24px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', zIndex: 2, boxShadow: '0 8px 24px -4px rgba(15, 23, 42, 0.06)' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: '#EFF6FF', border: '1.5px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="#2563EB">
                  <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                </svg>
              </div>
              <div style={{ fontWeight: 800, fontSize: '1.02rem', color: '#0F172A', marginBottom: '8px' }}>Team Formation</div>
              <div style={{ fontSize: '0.76rem', color: '#64748B', lineHeight: 1.45 }}>
                Find your fit.<br />Start collaborating.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
