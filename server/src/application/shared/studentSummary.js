/**
 * Builds a privacy-safe Student summary for project cards, applications, and match results.
 * Never exposes email or authentication credentials.
 */
export function toStudentSummary(student) {
  if (!student) return null;
  const pub = student.toPublicView();
  return {
    id: pub.id,
    name: pub.name,
    isEmailVerified: Boolean(pub.isEmailVerified),
    isCampusVerified: Boolean(pub.isCampusVerified),
    specialty: pub.profile?.specialty || null,
    skills: Array.isArray(pub.profile?.skills) ? pub.profile.skills : [],
    bio: pub.profile?.bio || '',
  };
}

/**
 * Batch-fetches unique students by ID and maps each ID to its public summary.
 */
export async function indexStudentSummaries(studentRepository, studentIds) {
  const summaries = new Map();
  if (!studentRepository || !Array.isArray(studentIds) || studentIds.length === 0) {
    return summaries;
  }

  const uniqueIds = [...new Set(studentIds.filter(Boolean).map(String))];
  const students = await Promise.all(uniqueIds.map((id) => studentRepository.findById(id)));
  for (const student of students) {
    if (student) {
      summaries.set(student.id, toStudentSummary(student));
    }
  }
  return summaries;
}
