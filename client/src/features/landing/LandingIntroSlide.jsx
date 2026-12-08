import React from 'react';

export function LandingIntroSlide({ isActive, isUnder900, prefersReducedMotion, onOpenSignup }) {
  return (
    <section
      id="intro"
      aria-label="Introduction"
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
        gridTemplateColumns: isUnder900 ? '1fr' : '1fr 1.15fr',
        gap: 'clamp(2rem, 3.5vw, 3.5rem)',
        alignItems: 'center',
      }}>
        {/* Left Column: Eyebrow, Main Headline, Subtitle, CTAs, 3 Blueprint Features */}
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
            <span>AI-Assisted Team Formation</span>
          </div>

          <h1 className="stagger-in" style={{
            animationDelay: '90ms',
            fontSize: 'clamp(2.3rem, 4vw, 3.8rem)',
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.035em',
            color: '#0F1B33',
            marginBottom: '1.1rem',
          }}>
            Find Your People.<br />
            <span style={{ color: '#1F4FE0' }}>Build Something Great.</span>
          </h1>

          <p className="stagger-in" style={{
            animationDelay: '180ms',
            fontSize: '1.02rem',
            color: '#5A6B87',
            lineHeight: 1.6,
            marginBottom: '2rem',
            maxWidth: '520px',
          }}>
            A smarter way for students to discover compatible teammates and exciting projects. Connect through skills, interests, experience, and availability with explainable matching.
          </p>

          <div className="stagger-in" style={{
            animationDelay: '270ms',
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap',
            marginBottom: '2.5rem',
          }}>
            <button
              onClick={onOpenSignup}
              className="chamfer-btn chamfer-btn-primary"
              aria-label="Find a Team"
              style={{ padding: '1px' }}
            >
              <span className="chamfer-btn-inner" style={{ padding: '0.7rem 1.65rem', fontSize: '0.92rem', fontWeight: 700 }}>
                Find a Team →
              </span>
            </button>
            <button
              onClick={onOpenSignup}
              className="chamfer-btn chamfer-btn-secondary"
              aria-label="Find Teammates"
              style={{ padding: '1px' }}
            >
              <span className="chamfer-btn-inner" style={{ padding: '0.7rem 1.65rem', fontSize: '0.92rem', fontWeight: 700 }}>
                Find Teammates →
              </span>
            </button>
          </div>

          <div className="stagger-in" style={{
            animationDelay: '360ms',
            display: 'flex',
            gap: 'clamp(1rem, 2vw, 2rem)',
            flexWrap: 'wrap',
            alignItems: 'center',
          }}>
            {[
              { title: 'Skill-Based', subtitle: 'Matching' },
              { title: 'Explainable', subtitle: 'Recommendations' },
              { title: 'Flexible', subtitle: 'Team Formation' },
            ].map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0 }}>
                  <rect x="1" y="1" width="18" height="18" stroke="#0F1B33" strokeWidth="1.5" fill="#FFFFFF" />
                  <path d="M1 19L19 1" stroke="#0F1B33" strokeWidth="1.5" />
                  <polygon points="1,19 19,1 19,19" fill={i === 1 ? '#FDE68A' : '#93C5FD'} fillOpacity={i === 1 ? 0.85 : 0.55} />
                </svg>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0F1B33', lineHeight: 1.25 }}>
                  <div>{f.title}</div>
                  <div>{f.subtitle}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Visual Architectural Formation Diagram */}
        <div className="stagger-in" style={{
          animationDelay: '270ms',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
        }}>
          <div style={{
            position: 'relative',
            width: '100%',
            maxWidth: '640px',
            height: '410px',
            margin: '0 auto',
          }}>
            <div style={{
              position: 'absolute',
              top: '10px',
              left: '290px',
              width: '110px',
              height: '110px',
              background: '#EFF6FF',
              opacity: 0.85,
              borderRadius: '8px',
              pointerEvents: 'none',
              zIndex: 0,
            }} />
            <div style={{
              position: 'absolute',
              top: '215px',
              left: '170px',
              width: '120px',
              height: '90px',
              background: '#FEF3C7',
              opacity: 0.55,
              borderRadius: '8px',
              pointerEvents: 'none',
              zIndex: 0,
            }} />

            <svg
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 3,
              }}
              viewBox="0 0 640 410"
              fill="none"
            >
              <rect x="225" y="54" width="6" height="12" rx="2" fill="#2563EB" />
              <rect x="225" y="344" width="6" height="12" rx="2" fill="#2563EB" />
              <rect x="399" y="54" width="6" height="12" rx="2" fill="#F59E0B" />
              <rect x="389" y="344" width="6" height="12" rx="2" fill="#2563EB" />
              <path d="M 231 60 H 250 A 12 12 0 0 1 262 72 V 171 A 12 12 0 0 0 274 183 H 276" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M 231 350 H 250 A 12 12 0 0 0 262 338 V 239 A 12 12 0 0 1 274 227 H 276" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M 364 183 H 376 A 12 12 0 0 0 388 171 V 72 A 12 12 0 0 1 400 60 H 405" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M 364 227 H 372 A 12 12 0 0 1 384 239 V 338 A 12 12 0 0 0 396 350 H 395" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>

            <div style={{ position: 'absolute', top: '205px', left: '320px', transform: 'translate(-50%, -50%)', width: '124px', height: '124px', border: '1px dashed #93C5FD', borderRadius: '4px', pointerEvents: 'none', zIndex: 1 }} />
            <div style={{ position: 'absolute', top: '205px', left: '320px', transform: 'translate(-38%, -62%)', width: '88px', height: '88px', background: '#1F4FE0', borderRadius: '12px', pointerEvents: 'none', zIndex: 2 }} />
            <div style={{ position: 'absolute', top: '205px', left: '320px', transform: 'translate(-62%, -38%)', width: '46px', height: '46px', background: '#F59E0B', borderRadius: '8px', pointerEvents: 'none', zIndex: 2 }} />

            <div style={{ position: 'absolute', top: '205px', left: '320px', transform: 'translate(-50%, -50%)', width: '88px', height: '88px', background: '#FFFFFF', border: '1.5px solid #0F172A', borderRadius: '14px', boxShadow: '0 10px 25px -4px rgba(37, 99, 235, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 4 }}>
              <div style={{ position: 'relative', width: '38px', height: '38px' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, width: '24px', height: '24px', border: '3px solid #1F4FE0', borderRadius: '2px', background: '#FFFFFF', zIndex: 2 }} />
                <div style={{ position: 'absolute', bottom: 0, right: 0, width: '24px', height: '24px', border: '3px solid #F59E0B', borderRadius: '2px', background: '#FFFFFF', zIndex: 1 }} />
                <div style={{ position: 'absolute', top: '5px', right: '3px', width: '4px', height: '4px', borderRadius: '50%', background: '#1F4FE0', zIndex: 3 }} />
              </div>
            </div>

            <div style={{ position: 'absolute', top: '15px', left: '10px', width: '215px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', boxShadow: '0 8px 20px -3px rgba(15, 23, 42, 0.05), 0 3px 6px -2px rgba(15, 23, 42, 0.03)', padding: '14px 18px', zIndex: 4 }}>
              <div style={{ position: 'absolute', top: '-6px', left: '-6px', width: '20px', height: '20px', borderTop: '3px solid #2563EB', borderLeft: '3px solid #2563EB', borderTopLeftRadius: '4px', pointerEvents: 'none' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#3B82F6" style={{ flexShrink: 0 }}>
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
                <span style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0F172A' }}>Student</span>
              </div>
              <div style={{ display: 'flex', gap: '5px' }}>
                {['React', 'Node.js', 'UI/UX'].map((tag) => (
                  <span key={tag} style={{ fontSize: '0.74rem', fontWeight: 600, color: '#1E293B', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '3px 8px' }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ position: 'absolute', bottom: '15px', left: '10px', width: '215px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', boxShadow: '0 8px 20px -3px rgba(15, 23, 42, 0.05), 0 3px 6px -2px rgba(15, 23, 42, 0.03)', padding: '14px 18px', zIndex: 4 }}>
              <div style={{ position: 'absolute', bottom: '-6px', left: '-6px', width: '20px', height: '20px', borderBottom: '3px solid #2563EB', borderLeft: '3px solid #2563EB', borderBottomLeftRadius: '4px', pointerEvents: 'none' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#3B82F6" style={{ flexShrink: 0 }}>
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
                <span style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0F172A' }}>Student</span>
              </div>
              <div style={{ display: 'flex', gap: '5px' }}>
                {['Python', 'ML', 'Backend'].map((tag) => (
                  <span key={tag} style={{ fontSize: '0.74rem', fontWeight: 600, color: '#1E293B', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '3px 8px' }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ position: 'absolute', top: '15px', right: '10px', width: '225px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', boxShadow: '0 8px 20px -3px rgba(15, 23, 42, 0.05), 0 3px 6px -2px rgba(15, 23, 42, 0.03)', padding: '14px 18px', zIndex: 4 }}>
              <div style={{ position: 'absolute', top: '-6px', right: '-6px', width: '20px', height: '20px', borderTop: '3px solid #F59E0B', borderRight: '3px solid #F59E0B', borderTopRightRadius: '4px', pointerEvents: 'none' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#F59E0B" style={{ flexShrink: 0 }}>
                  <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                </svg>
                <span style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0F172A' }}>Project</span>
              </div>
              <div style={{ marginBottom: '10px' }}>
                <div style={{ height: '4px', width: '85%', background: '#CBD5E1', borderRadius: '2px', marginBottom: '4px' }} />
                <div style={{ height: '4px', width: '60%', background: '#E2E8F0', borderRadius: '2px' }} />
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {['Web App', 'Team (3-4)'].map((tag, tIdx) => (
                  <span key={tag} style={{ fontSize: '0.74rem', fontWeight: 600, color: tIdx === 0 ? '#B45309' : '#1E293B', background: tIdx === 0 ? '#FFFBEB' : '#F1F5F9', border: tIdx === 0 ? '1px solid #FDE68A' : '1px solid #E2E8F0', borderRadius: '8px', padding: '3px 8px' }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ position: 'absolute', bottom: '15px', right: '10px', width: '235px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', boxShadow: '0 8px 20px -3px rgba(15, 23, 42, 0.05), 0 3px 6px -2px rgba(15, 23, 42, 0.03)', padding: '14px 18px', zIndex: 4 }}>
              <div style={{ position: 'absolute', bottom: '-6px', right: '-6px', width: '20px', height: '20px', borderBottom: '3px solid #2563EB', borderRight: '3px solid #2563EB', borderBottomRightRadius: '4px', pointerEvents: 'none' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="#3B82F6" style={{ flexShrink: 0 }}>
                    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                  </svg>
                  <span style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0F172A' }}>Team Match</span>
                </div>
                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#22C55E', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.74rem', fontWeight: '900' }}>
                  ✓
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#EFF6FF', border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#2563EB">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
