import React from 'react';
import { CircularGauge, CardCornerBrackets } from './ArchitecturalGraphics.jsx';
import {
  IconDiamond,
  IconClock,
  IconGlobe,
  IconUsers,
  IconChart,
  IconCode,
  IconFileText,
} from '../../components/ui/Icons.jsx';

export function ProfileView({
  currentUser,
  userProfile,
  onOpenEditProfile,
}) {
  const name = currentUser?.name || 'Dev Barot';
  const email = currentUser?.email || '202512069@dau.ac.in';
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const specialty = userProfile?.specialty || 'Backend';
  const availability = userProfile?.weeklyAvailability ? `${userProfile.weeklyAvailability} hours / week` : '10 hours / week';
  const timezone = userProfile?.timezone || 'UTC';
  const workingStyle = userProfile?.workingStyle
    ? userProfile.workingStyle.charAt(0).toUpperCase() + userProfile.workingStyle.slice(1)
    : 'Collaborative';
  const experience = userProfile?.experienceLevel
    ? userProfile.experienceLevel.charAt(0).toUpperCase() + userProfile.experienceLevel.slice(1)
    : 'Intermediate';
  const skills = userProfile?.skills && userProfile.skills.length > 0 ? userProfile.skills : ['React', 'Node.js'];
  const bio = userProfile?.bio && userProfile.bio.trim().length > 0 ? userProfile.bio.trim() : null;

  // Compute completeness score
  const checks = [
    { label: 'Specialty', checked: Boolean(specialty) },
    { label: 'Skills', checked: skills.length > 0 },
    { label: 'Weekly hours', checked: Boolean(availability) },
    { label: 'Working style', checked: Boolean(workingStyle) },
    { label: 'Experience', checked: Boolean(experience) },
    { label: 'Bio', checked: Boolean(bio) },
  ];
  const completedCount = checks.filter((c) => c.checked).length;
  const percentage = Math.round((completedCount / checks.length) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      {/* 2-Column Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 390px) minmax(0, 1fr)',
          gap: '1.5rem',
        }}
      >
        {/* Left Column: Avatar & Completeness Card */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1.5px solid #0F1B33',
            padding: '1.75rem 1.5rem',
            boxShadow: '2px 2px 0px #0F1B33',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <CardCornerBrackets corners={['topLeft', 'bottomRight']} color="#F59E0B" size={14} thickness={2.5} />

          {/* Top Row: User Identity (Left) & Completeness Gauge (Right) side-by-side */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              width: '100%',
              gap: '1rem',
              marginBottom: '1.35rem',
            }}
          >
            {/* Left: Avatar with brackets, Name, Email, Verified Badge */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', flex: 1, minWidth: 0 }}>
              {/* Avatar with blue and amber offset framing */}
              <div style={{ position: 'relative', margin: '7px 0 12px 7px' }}>
                {/* Top-left Blue Bracket */}
                <div
                  style={{
                    position: 'absolute',
                    top: '-7px',
                    left: '-7px',
                    width: '18px',
                    height: '18px',
                    borderTop: '2.5px solid #1F4FE0',
                    borderLeft: '2.5px solid #1F4FE0',
                  }}
                />
                {/* Bottom-right Amber Bracket */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-7px',
                    right: '-7px',
                    width: '18px',
                    height: '18px',
                    borderBottom: '2.5px solid #F59E0B',
                    borderRight: '2.5px solid #F59E0B',
                  }}
                />

                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    backgroundColor: '#EFF6FF',
                    border: '1.5px solid #BFDBFE',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '900',
                    fontSize: '1.4rem',
                    color: '#0F1B33',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {initials}
                </div>
              </div>

              {/* Name & Email */}
              <h2 style={{ fontSize: '1.25rem', fontWeight: '900', color: '#0F1B33', margin: '0 0 0.2rem 0' }}>
                {name}
              </h2>
              <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600', marginBottom: '0.75rem', wordBreak: 'break-all' }}>
                {email}
              </span>

              {/* Verification Badge */}
              <div
                style={{
                  padding: '4px 12px',
                  border: '1.5px solid #0F1B33',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.78rem',
                  fontWeight: '800',
                  color: '#0F1B33',
                }}
              >
                <span style={{ color: '#F59E0B' }}>◆</span> Verified
              </div>
            </div>

            {/* Right: Circular Completeness Gauge side-by-side */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                paddingTop: '0.25rem',
              }}
            >
              <CircularGauge percentage={percentage || 83} size={84} strokeWidth={8} showAmberAccent={false} />
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: '800',
                  color: '#64748B',
                  marginTop: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                Completed
              </span>
            </div>
          </div>

          <div style={{ width: '100%', height: '1px', backgroundColor: '#EEF2F6', marginBottom: '1.25rem' }} />

          {/* Checklist */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0F1B33', marginBottom: '0.25rem' }}>
              Profile completeness
            </span>
            {checks.map((c) => (
              <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '16px',
                    height: '16px',
                    backgroundColor: c.checked ? '#1F4FE0' : '#FFFFFF',
                    border: `1.5px solid ${c.checked ? '#1F4FE0' : '#CBD5E1'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '2px',
                    color: '#FFFFFF',
                    fontSize: '0.65rem',
                    fontWeight: '900',
                  }}
                >
                  {c.checked ? '✓' : ''}
                </div>
                <span style={{ fontSize: '0.82rem', fontWeight: '700', color: c.checked ? '#0F1B33' : '#64748B' }}>
                  {c.label}
                </span>
              </div>
            ))}
          </div>

          {/* Prompt card at bottom (only displayed if bio is not yet filled) */}
          {!bio && (
            <div
              style={{
                marginTop: '1.5rem',
                width: '100%',
                padding: '0.85rem 1rem',
                backgroundColor: '#EFF6FF',
                border: '1px solid #BFDBFE',
                borderRadius: '2px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: '#1F4FE0', fontSize: '1rem', fontWeight: '800' }}>ⓘ</span>
                <span style={{ fontSize: '0.74rem', color: '#1E40AF', fontWeight: '700' }}>
                  Complete your bio to improve your matches.
                </span>
              </div>
              <button
                onClick={onOpenEditProfile}
                type="button"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#1F4FE0',
                  fontWeight: '800',
                  fontSize: '0.74rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Add bio →
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Matching Profile & How it helps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Matching Profile Table */}
          <div
            style={{
              background: '#FFFFFF',
              border: '1.5px solid #0F1B33',
              padding: '1.75rem',
              boxShadow: '2px 2px 0px #0F1B33',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ display: 'inline-block', width: '3px', height: '18px', backgroundColor: '#1F4FE0' }} />
                <h2 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0F1B33', margin: 0 }}>
                  Matching profile
                </h2>
              </div>

              <button
                onClick={onOpenEditProfile}
                type="button"
                style={{
                  position: 'relative',
                  backgroundColor: '#1F4FE0',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '0.55rem 1.35rem',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: '700',
                  fontSize: '0.88rem',
                  clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%)',
                  boxShadow: '2px 2px 0px #0F1B33',
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translate(-1px, -1px)';
                  e.currentTarget.style.boxShadow = '3px 3px 0px #0F1B33';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '2px 2px 0px #0F1B33';
                }}
              >
                Edit profile
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {/* Specialty */}
              <div style={{ display: 'grid', gridTemplateColumns: '170px 1fr', alignItems: 'center', padding: '0.9rem 0', borderBottom: '1px solid #EEF2F6' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#5A6B87', fontSize: '0.86rem', fontWeight: '700' }}>
                  <div style={{ width: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <IconDiamond size={15} color="#1F4FE0" />
                  </div>
                  <span>Specialty</span>
                </div>
                <div style={{ fontWeight: '800', fontSize: '0.92rem', color: '#0F1B33' }}>
                  {specialty}
                </div>
              </div>

              {/* Availability */}
              <div style={{ display: 'grid', gridTemplateColumns: '170px 1fr', alignItems: 'center', padding: '0.9rem 0', borderBottom: '1px solid #EEF2F6' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#5A6B87', fontSize: '0.86rem', fontWeight: '700' }}>
                  <div style={{ width: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <IconClock size={15} color="#1F4FE0" />
                  </div>
                  <span>Availability</span>
                </div>
                <div style={{ fontWeight: '800', fontSize: '0.92rem', color: '#0F1B33' }}>
                  {availability}
                </div>
              </div>

              {/* Timezone */}
              <div style={{ display: 'grid', gridTemplateColumns: '170px 1fr', alignItems: 'center', padding: '0.9rem 0', borderBottom: '1px solid #EEF2F6' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#5A6B87', fontSize: '0.86rem', fontWeight: '700' }}>
                  <div style={{ width: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <IconGlobe size={15} color="#1F4FE0" />
                  </div>
                  <span>Timezone</span>
                </div>
                <div style={{ fontWeight: '800', fontSize: '0.92rem', color: '#0F1B33' }}>
                  {timezone}
                </div>
              </div>

              {/* Working style */}
              <div style={{ display: 'grid', gridTemplateColumns: '170px 1fr', alignItems: 'center', padding: '0.9rem 0', borderBottom: '1px solid #EEF2F6' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#5A6B87', fontSize: '0.86rem', fontWeight: '700' }}>
                  <div style={{ width: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <IconUsers size={15} color="#1F4FE0" />
                  </div>
                  <span>Working style</span>
                </div>
                <div style={{ fontWeight: '800', fontSize: '0.92rem', color: '#0F1B33' }}>
                  {workingStyle}
                </div>
              </div>

              {/* Experience */}
              <div style={{ display: 'grid', gridTemplateColumns: '170px 1fr', alignItems: 'center', padding: '0.9rem 0', borderBottom: '1px solid #EEF2F6' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#5A6B87', fontSize: '0.86rem', fontWeight: '700' }}>
                  <div style={{ width: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <IconChart size={15} color="#1F4FE0" />
                  </div>
                  <span>Experience</span>
                </div>
                <div style={{ fontWeight: '800', fontSize: '0.92rem', color: '#0F1B33' }}>
                  {experience}
                </div>
              </div>

              {/* Skills */}
              <div style={{ display: 'grid', gridTemplateColumns: '170px 1fr', alignItems: 'center', padding: '0.9rem 0', borderBottom: '1px solid #EEF2F6' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#5A6B87', fontSize: '0.86rem', fontWeight: '700' }}>
                  <div style={{ width: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <IconCode size={15} color="#1F4FE0" />
                  </div>
                  <span>Skills</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {skills.map((s) => (
                    <span
                      key={s}
                      style={{
                        fontSize: '0.8rem',
                        padding: '3px 10px',
                        backgroundColor: '#EFF6FF',
                        border: '1px solid #BFDBFE',
                        color: '#1E40AF',
                        fontWeight: '700',
                        borderRadius: '999px',
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bio */}
              <div style={{ display: 'grid', gridTemplateColumns: '170px 1fr', alignItems: 'flex-start', padding: '0.9rem 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#5A6B87', fontSize: '0.86rem', fontWeight: '700', paddingTop: '2px' }}>
                  <div style={{ width: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <IconFileText size={15} color="#1F4FE0" />
                  </div>
                  <span>Bio</span>
                </div>
                <div style={{ fontStyle: bio ? 'normal' : 'italic', color: bio ? '#0F1B33' : '#64748B', fontSize: '0.9rem', lineHeight: 1.5, wordBreak: 'break-word' }}>
                  {bio || 'No bio yet.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

