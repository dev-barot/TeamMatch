import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCORING_WEIGHTS } from '../../src/domain/matching/weights.js';
import {
  skillOverlap,
  fillsSkillGap,
  specialtyFitsPosition,
  availabilityFits,
  workingStyleCompatible,
} from '../../src/domain/matching/rules/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('Domain: Scoring Rules Isolation & Weights Cleanliness', () => {
  describe('Rule Cleanliness (OCP / Centralized Weights Requirement)', () => {
    it('verifies that no numeric literals > 1 exist in any rule implementation file', () => {
      const rulesDir = path.resolve(__dirname, '../../src/domain/matching/rules');
      const files = fs.readdirSync(rulesDir).filter(f => f.endsWith('.js') && f !== 'index.js');

      // Regex matching standalone numbers > 1
      const numericLiteralRegex = /(?<![a-zA-Z0-9_$])([2-9]|\d{2,})(?![a-zA-Z0-9_$])/g;

      const violations = [];

      for (const file of files) {
        const filePath = path.join(rulesDir, file);
        const content = fs.readFileSync(filePath, 'utf8');

        // Remove comments and string literals so comments/strings don't trigger false positives
        const codeOnly = content
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .replace(/\/\/.*/g, '');

        const matches = codeOnly.match(numericLiteralRegex);
        if (matches) {
          violations.push({ file, matches });
        }
      }

      expect(violations).toEqual([]);
    });
  });

  describe('skillOverlap Rule', () => {
    const project = { requiredSkills: ['React', 'Node.js', 'PostgreSQL', 'Docker'] };

    it('returns exact proportional points and reason for partial match', () => {
      const student = { profile: { skills: ['React', 'Node.js'] } };
      const result = skillOverlap.evaluate(student, project);

      expect(result).not.toBeNull();
      // 2 / 4 = 0.5 * 50 = 25
      expect(result.points).toBe(25);
      expect(result.reason).toBe('Has 2 of 4 required skills (React, Node.js)');
    });

    it('returns maximum 50 points when 100% of skills are matched', () => {
      const student = { profile: { skills: ['react', 'NODE.JS', 'postgresql', 'docker', 'python'] } };
      const result = skillOverlap.evaluate(student, project);

      expect(result).not.toBeNull();
      expect(result.points).toBe(SCORING_WEIGHTS.SKILL_OVERLAP_MAX);
    });

    it('returns null when 0 skills match', () => {
      const student = { profile: { skills: ['Figma', 'UI/UX'] } };
      expect(skillOverlap.evaluate(student, project)).toBeNull();
    });
  });

  describe('fillsSkillGap Rule', () => {
    const project = { requiredSkills: ['React', 'Docker', 'Kubernetes'] };

    it('returns proportional points and reason for skills missing across existing team members', () => {
      const teamMembers = [
        { profile: { skills: ['React'] } },
      ];
      // Team only has React; Docker and Kubernetes are 2 gaps -> filling 1/2 gives round(15 * 0.5) = 8
      const student = { profile: { skills: ['Docker', 'AWS'] } };
      const result = fillsSkillGap.evaluate(student, project, teamMembers);

      expect(result).not.toBeNull();
      expect(result.points).toBe(Math.round(SCORING_WEIGHTS.FILLS_SKILL_GAP * 0.5));
      expect(result.reason).toBe('Fills skill gap: Docker');
    });

    it('awards maximum 15 points when candidate covers all missing team skill gaps even on large stacks', () => {
      const largeProject = {
        requiredSkills: ['Node.js', 'Express.js', 'Django', 'FastAPI', 'Python', 'MongoDB'],
      };
      const student = {
        profile: { skills: ['Node.js', 'Express.js', 'Django', 'FastAPI', 'Python', 'MongoDB'] },
      };
      const result = fillsSkillGap.evaluate(student, largeProject, []);

      expect(result).not.toBeNull();
      expect(result.points).toBe(SCORING_WEIGHTS.FILLS_SKILL_GAP);
    });

    it('returns null if existing team already covers all required skills', () => {
      const teamMembers = [
        { profile: { skills: ['React', 'Docker', 'Kubernetes'] } },
      ];
      const student = { profile: { skills: ['Docker'] } };
      expect(fillsSkillGap.evaluate(student, project, teamMembers)).toBeNull();
    });
  });

  describe('specialtyFitsPosition Rule', () => {
    const project = {
      positions: [
        { specialty: 'Backend', headcount: 2, filledCount: 1, remaining: 1 },
        { specialty: 'Frontend', headcount: 1, filledCount: 1, remaining: 0 },
      ],
    };

    it('returns points when student specialty matches an open position with remaining seats', () => {
      const student = { profile: { specialty: 'Backend' } };
      const result = specialtyFitsPosition.evaluate(student, project);

      expect(result).not.toBeNull();
      expect(result.points).toBe(SCORING_WEIGHTS.SPECIALTY_FITS_POSITION);
      expect(result.reason).toBe('Fills open Backend position');
    });

    it('returns null when matching position is already full', () => {
      const student = { profile: { specialty: 'Frontend' } };
      expect(specialtyFitsPosition.evaluate(student, project)).toBeNull();
    });
  });

  describe('availabilityFits Rule', () => {
    it('returns proportional points when student weekly availability is >= 50% of commitment', () => {
      const project = { commitmentLevel: 'medium' }; // medium = 10h target
      const student = { profile: { weeklyAvailability: 8 } };

      const result = availabilityFits.evaluate(student, project);
      expect(result).not.toBeNull();
      expect(result.points).toBe(8);
      expect(result.reason).toBe('Available 8h/week for a medium commitment');
    });

    it('returns null when availability is below 50%', () => {
      const project = { commitmentLevel: 'high' }; // high = 20h, threshold = 10h
      const student = { profile: { weeklyAvailability: 4 } };

      expect(availabilityFits.evaluate(student, project)).toBeNull();
    });

    it.each([
      ['medium', 4, null],
      ['medium', 5, 5],
      ['medium', 10, 10],
      ['low', 10, 10],
      ['high', 10, 5],
      ['high', 20, 10],
    ])('for %s commitment, %ih/week awards %s points', (commitmentLevel, hours, expectedPoints) => {
      const project = { commitmentLevel };
      const student = { profile: { weeklyAvailability: hours } };
      const result = availabilityFits.evaluate(student, project);
      expect(result ? result.points : null).toBe(expectedPoints);
    });
  });

  describe('workingStyleCompatible Rule', () => {
    it('returns null when 0 accepted members exist (Rule R4 requirement)', () => {
      const student = { profile: { workingStyle: 'collaborative' } };
      const project = {};
      const teamMembers = [];

      expect(workingStyleCompatible.evaluate(student, project, teamMembers)).toBeNull();
    });

    it('returns points and reason when >= 1 accepted member exists', () => {
      const student = { profile: { workingStyle: 'collaborative' } };
      const project = {};
      const teamMembers = [
        { profile: { workingStyle: 'collaborative' } },
      ];

      const result = workingStyleCompatible.evaluate(student, project, teamMembers);
      expect(result).not.toBeNull();
      expect(result.points).toBe(SCORING_WEIGHTS.WORKING_STYLE_COMPATIBLE);
      expect(result.reason).toBe('Working style complements the Team');
    });
  });
});
