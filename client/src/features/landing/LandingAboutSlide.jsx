import React from 'react';

const COMPARISON_ROWS = [
  { trad: 'Relying on existing friend groups', tm: 'Discovering compatible students' },
  { trad: 'Manually searching for teammates', tm: 'Smart rule-ranked recommendations' },
  { trad: 'Guessing compatibility', tm: 'Explainable matching reasons' },
  { trad: 'Unclear team requirements', tm: 'Defined roles and skill requirements' },
  { trad: 'Informal coordination', tm: 'Structured applications, invitations and messaging' },
];

export function LandingAboutSlide({ isActive, isUnder900, prefersReducedMotion, onOpenSignup, onOpenLogin }) {
  return (
    <section
      id="about"
      aria-label="About us"
      style={{
        width: '33.333333%',
        height: '100%',
        flexShrink: 0,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(2rem, 4.5vh, 3.25rem) clamp(1rem, 2.5vw, 2.5rem) clamp(2.5rem, 5.5vh, 3.75rem) clamp(1rem, 2.5vw, 2.5rem)',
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
            marginBottom: '0.65rem',
            boxShadow: '1px 1px 0px rgba(15, 27, 51, 0.08)',
          }}>
            <span style={{ color: '#F59E0B', fontSize: '0.72rem' }}>◆</span>
            <span>03. ABOUT US</span>
          </div>

          <h2 className="stagger-in" style={{
            animationDelay: '90ms',
            fontSize: 'clamp(1.75rem, 2.7vw, 2.6rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.035em',
            color: '#0F1B33',
            marginBottom: '0.65rem',
          }}>
            Great Projects Begin<br />
            with the <span style={{ color: '#1F4FE0' }}>Right People.</span>
          </h2>

          <div className="stagger-in" style={{
            animationDelay: '180ms',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            fontSize: '0.88rem',
            color: '#5A6B87',
            lineHeight: 1.5,
            marginBottom: '1rem',
            maxWidth: '480px',
          }}>
            <p style={{ margin: 0 }}>
              Finding teammates shouldn't depend on who you already know. Students have different skills, ideas, interests and ambitions, yet finding people with compatible abilities and availability can be challenging.
            </p>
            <p style={{ margin: 0 }}>
              TeamMatch bridges that gap by bringing students and projects together through intelligent, transparent and compatibility-driven recommendations.
            </p>
          </div>

          <div className="stagger-in" style={{ animationDelay: '270ms', display: 'flex', alignItems: 'stretch', marginBottom: '1.1rem' }}>
            <div style={{ width: '3.5px', background: 'linear-gradient(to bottom, #1F4FE0 65%, #F59E0B 100%)', borderRadius: '2px', marginRight: '12px' }} />
            <div>
              <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#0F1B33', lineHeight: 1.3 }}>Have an Idea? Looking for a Team?</div>
              <div style={{ fontSize: '0.8rem', color: '#5A6B87', marginTop: '2px' }}>Your next collaboration starts here.</div>
            </div>
          </div>

          <div className="stagger-in" style={{ animationDelay: '360ms', display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
            <button onClick={onOpenSignup} className="chamfer-btn chamfer-btn-primary" aria-label="Get Started" style={{ padding: '1px' }}>
              <span className="chamfer-btn-inner" style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem', fontWeight: 700 }}>
                Get Started →
              </span>
            </button>
            <button onClick={onOpenLogin} className="chamfer-btn chamfer-btn-secondary" aria-label="Explore Projects" style={{ padding: '1px' }}>
              <span className="chamfer-btn-inner" style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem', fontWeight: 700 }}>
                Explore Projects
              </span>
            </button>
          </div>
        </div>

        {/* Right Column: 3 Isometric Cards on Pedestals + Comparison Matrix Table */}
        <div className="stagger-in" style={{ animationDelay: '270ms', display: 'flex', flexDirection: 'column', gap: '0.65rem', width: '100%' }}>
          <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', alignItems: 'flex-end', paddingBottom: '8px' }}>
            <svg style={{ position: 'absolute', bottom: '0px', left: '-6px', right: '-6px', width: 'calc(100% + 12px)', height: '38px', pointerEvents: 'none', zIndex: 1 }} viewBox="0 0 600 46" preserveAspectRatio="none">
              <polygon points="8,18 182,12 198,22 24,28" fill="#EFF6FF" />
              <polygon points="24,28 198,22 198,40 24,46" fill="#DBEAFE" />
              <polygon points="8,18 24,28 24,46 8,36" fill="#BFDBFE" />
              <polygon points="208,8 392,3 408,12 224,18" fill="#FEF3C7" />
              <polygon points="224,18 408,12 408,34 224,40" fill="#FDE68A" />
              <polygon points="208,8 224,18 224,40 208,30" fill="#F59E0B" />
              <polygon points="418,18 592,12 608,22 434,28" fill="#EFF6FF" />
              <polygon points="434,28 608,22 608,40 434,46" fill="#DBEAFE" />
              <polygon points="418,18 434,28 434,46 418,36" fill="#BFDBFE" />
            </svg>

            <div style={{ position: 'relative', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '12px 10px', zIndex: 2, boxShadow: '0 8px 20px -3px rgba(15, 23, 42, 0.05)', minHeight: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ position: 'absolute', top: '-6px', left: '-6px', width: '18px', height: '18px', borderTop: '3px solid #2563EB', borderLeft: '3px solid #2563EB', borderTopLeftRadius: '4px', pointerEvents: 'none' }} />
              <div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '4px' }}>
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
                <div style={{ fontWeight: 800, fontSize: '0.8rem', color: '#0F172A', marginBottom: '3px', lineHeight: 1.25 }}>Compatibility Over Convenience</div>
              </div>
              <p style={{ fontSize: '0.68rem', color: '#64748B', lineHeight: 1.35, margin: 0 }}>
                Build teams around complementary skills, interests and availability rather than familiarity alone.
              </p>
            </div>

            <div style={{ position: 'relative', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '12px 10px', zIndex: 2, transform: 'translateY(-6px)', boxShadow: '0 12px 24px -4px rgba(245, 158, 11, 0.16), 0 4px 10px -2px rgba(15, 23, 42, 0.04)', minHeight: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ position: 'absolute', top: '-6px', right: '-6px', width: '18px', height: '18px', borderTop: '3px solid #F59E0B', borderRight: '3px solid #F59E0B', borderTopRightRadius: '4px', pointerEvents: 'none' }} />
              <div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '4px' }}>
                  <path d="M12 3l1.912 5.885a2 2 0 0 0 1.272 1.272L21 12l-5.816 1.843a2 2 0 0 0-1.272 1.272L12 21l-1.912-5.885a2 2 0 0 0-1.272-1.272L3 12l5.885-1.912a2 2 0 0 0 1.272-1.272L12 3z" />
                </svg>
                <div style={{ fontWeight: 800, fontSize: '0.8rem', color: '#0F172A', marginBottom: '3px', lineHeight: 1.25 }}>Transparency Over Guesswork</div>
              </div>
              <p style={{ fontSize: '0.68rem', color: '#64748B', lineHeight: 1.35, margin: 0 }}>
                Understand why a student or project is recommended through clear, explainable matching reasons.
              </p>
            </div>

            <div style={{ position: 'relative', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '12px 10px', zIndex: 2, boxShadow: '0 8px 20px -3px rgba(15, 23, 42, 0.05)', minHeight: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ position: 'absolute', top: '-6px', right: '-6px', width: '18px', height: '18px', borderTop: '3px solid #2563EB', borderRight: '3px solid #2563EB', borderTopRightRadius: '4px', pointerEvents: 'none' }} />
              <div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '4px' }}>
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <div style={{ fontWeight: 800, fontSize: '0.8rem', color: '#0F172A', marginBottom: '3px', lineHeight: 1.25 }}>Collaboration Without Barriers</div>
              </div>
              <p style={{ fontSize: '0.68rem', color: '#64748B', lineHeight: 1.35, margin: 0 }}>
                Make it easier for students to discover opportunities, connect with others and build meaningful projects.
              </p>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
              <div style={{ width: '3px', height: '14px', background: '#F59E0B', borderRadius: '2px' }} />
              <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#0F1B33' }}>What Makes TeamMatch Different?</span>
            </div>

            <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 14px -2px rgba(15, 23, 42, 0.04)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                <div style={{ background: '#F1F5F9', padding: '5px 10px', textAlign: 'center', fontWeight: 800, fontSize: '0.78rem', color: '#0F172A', borderBottom: '1px solid #E2E8F0', borderRight: '1px solid #E2E8F0' }}>
                  Traditional Team Formation
                </div>
                <div style={{ background: '#1F4FE0', padding: '5px 10px', textAlign: 'center', fontWeight: 800, fontSize: '0.78rem', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }}>
                  <div style={{ position: 'relative', width: '14px', height: '14px' }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, width: '9px', height: '9px', border: '1.5px solid #FFFFFF', borderRadius: '1px' }} />
                    <div style={{ position: 'absolute', bottom: 0, right: 0, width: '9px', height: '9px', border: '1.5px solid #F2A33A', borderRadius: '1px' }} />
                  </div>
                  <span>TeamMatch</span>
                </div>
              </div>

              {COMPARISON_ROWS.map((row, idx) => (
                <div key={row.trad} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: idx === COMPARISON_ROWS.length - 1 ? 'none' : '1px solid #F1F5F9', background: idx % 2 === 1 ? '#FAFBFD' : '#FFFFFF' }}>
                  <div style={{ padding: '4px 10px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.7rem', color: '#475569', borderRight: '1px solid #E2E8F0' }}>
                    <span style={{ width: '14px', height: '14px', borderRadius: '3px', background: '#F1F5F9', color: '#64748B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', fontWeight: 800, flexShrink: 0 }}>
                      ✕
                    </span>
                    <span>{row.trad}</span>
                  </div>
                  <div style={{ padding: '4px 10px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.7rem', fontWeight: 600, color: '#0F172A', background: '#F8FAFC' }}>
                    <span style={{ width: '14px', height: '14px', borderRadius: '3px', background: idx === 2 ? '#F59E0B' : '#1F4FE0', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', fontWeight: 900, flexShrink: 0 }}>
                      ✓
                    </span>
                    <span>{row.tm}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
