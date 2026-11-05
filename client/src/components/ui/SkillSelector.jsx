import React, { useState } from 'react';
import { SKILL_CATEGORIES } from '../../constants/skillsAndZones.js';
import { IconClose } from './Icons.jsx';

export function SkillSelector({
  skills = [],
  onChange,
  disabled = false,
  label = 'Skills',
  helpText = 'Select technical skills from the dropdown',
}) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customSkill, setCustomSkill] = useState('');

  // Normalize selected skills for deduplication checks
  const normalizedSelected = new Set(
    skills.map((s) => (typeof s === 'string' ? s.trim().toLowerCase() : ''))
  );

  const handleSelectSkill = (e) => {
    const selected = e.target.value;
    if (!selected) return;

    if (!normalizedSelected.has(selected.trim().toLowerCase())) {
      onChange([...skills, selected.trim()]);
    }
    // Instantly reset the dropdown so it closes and is ready for the next selection
    e.target.value = '';
  };

  const handleRemoveSkill = (skillToRemove) => {
    onChange(skills.filter((s) => s.toLowerCase() !== skillToRemove.toLowerCase()));
  };

  const handleAddCustomSkill = (e) => {
    e.preventDefault();
    const clean = customSkill.trim();
    if (!clean) return;

    if (!normalizedSelected.has(clean.toLowerCase())) {
      onChange([...skills, clean]);
    }
    setCustomSkill('');
    setShowCustomInput(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#334155', margin: 0 }}>
            {label}
          </label>
          {skills.length > 0 && (
            <span style={{ fontSize: '0.74rem', color: '#1F4FE0', fontWeight: '700' }}>
              {skills.length} selected
            </span>
          )}
        </div>
      )}

      {/* Selected Chips Area */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.45rem',
          minHeight: '38px',
          padding: '0.55rem 0.75rem',
          backgroundColor: '#F8FAFC',
          border: '1.5px solid #CBD5E1',
          borderRadius: '4px',
          alignItems: 'center',
        }}
      >
        {skills.length === 0 ? (
          <span style={{ fontSize: '0.82rem', color: '#94A3B8', fontStyle: 'italic' }}>
            No skills selected yet. Choose from the dropdown below.
          </span>
        ) : (
          skills.map((skill) => (
            <span
              key={skill}
              style={{
                backgroundColor: '#EFF6FF',
                border: '1px solid #BFDBFE',
                color: '#1E40AF',
                padding: '3px 8px 3px 10px',
                borderRadius: '999px',
                fontSize: '0.8rem',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                boxShadow: '0 1px 2px rgba(37,99,235,0.06)',
              }}
            >
              {skill}
              {!disabled && (
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  aria-label={`Remove ${skill}`}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#2563EB',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '2px',
                    borderRadius: '50%',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = '#B91C1C'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = '#2563EB'; }}
                >
                  <IconClose size={12} />
                </button>
              )}
            </span>
          ))
        )}
      </div>

      {/* Skill Dropdown Picker */}
      {!disabled && (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            defaultValue=""
            onChange={handleSelectSkill}
            style={{
              flex: 1,
              minWidth: '220px',
              padding: '0.65rem 0.85rem',
              borderRadius: '4px',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #0F1B33',
              color: '#0F1B33',
              fontSize: '0.88rem',
              fontWeight: '600',
              cursor: 'pointer',
              outline: 'none',
              boxShadow: '2px 2px 0px #0F1B33',
            }}
          >
            <option value="" disabled>
              + Select a skill to add...
            </option>
            {Object.entries(SKILL_CATEGORIES).map(([category, catSkills]) => {
              const available = catSkills.filter(
                (s) => !normalizedSelected.has(s.trim().toLowerCase())
              );
              if (available.length === 0) return null;
              return (
                <optgroup key={category} label={category}>
                  {available.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>

          {/* Optional Custom Skill Button/Input */}
          {!showCustomInput ? (
            <button
              type="button"
              onClick={() => setShowCustomInput(true)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#1F4FE0',
                fontSize: '0.78rem',
                fontWeight: '700',
                cursor: 'pointer',
                textDecoration: 'underline',
                whiteSpace: 'nowrap',
              }}
            >
              + Other skill
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Custom skill name"
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAddCustomSkill(e); }}
                style={{
                  padding: '0.55rem 0.75rem',
                  border: '1.5px solid #0F1B33',
                  borderRadius: '3px',
                  fontSize: '0.82rem',
                  outline: 'none',
                  width: '140px',
                }}
              />
              <button
                type="button"
                onClick={handleAddCustomSkill}
                style={{
                  backgroundColor: '#1F4FE0',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '0.55rem 0.75rem',
                  borderRadius: '3px',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => { setShowCustomInput(false); setCustomSkill(''); }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64748B',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {helpText && (
        <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
          {helpText}
        </span>
      )}
    </div>
  );
}
