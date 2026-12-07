/**
 * Standardized catalog of technical skills.
 * Used across Sign-Up, Profile Editor, and Project Creation to prevent typos and ensure
 * 100% deterministic matching engine scoring.
 */

export const SKILL_CATEGORIES = {
  'Languages': [
    'JavaScript',
    'TypeScript',
    'Python',
    'Java',
    'C++',
    'C#',
    'Go',
    'Rust',
    'PHP',
    'Ruby',
    'Swift',
    'Kotlin',
    'Dart',
    'SQL',
    'HTML/CSS',
  ],
  'Frontend': [
    'React',
    'Next.js',
    'Vue.js',
    'Angular',
    'Svelte',
    'Tailwind CSS',
    'Redux',
    'HTML5',
    'CSS3',
    'Bootstrap',
    'Webpack',
    'Vite',
  ],
  'Backend & APIs': [
    'Node.js',
    'Express.js',
    'Django',
    'FastAPI',
    'Flask',
    'Spring Boot',
    'ASP.NET',
    'NestJS',
    'GraphQL',
    'REST API',
    'Socket.IO',
    'gRPC',
  ],
  'Databases & Storage': [
    'MongoDB',
    'PostgreSQL',
    'MySQL',
    'Redis',
    'SQLite',
    'Firebase',
    'Supabase',
    'Cassandra',
    'Prisma',
  ],
  'AI / Machine Learning': [
    'PyTorch',
    'TensorFlow',
    'Scikit-Learn',
    'Pandas',
    'NumPy',
    'OpenCV',
    'Keras',
    'NLP',
    'Computer Vision',
    'LLMs',
    'Hugging Face',
    'LangChain',
  ],
  'Cloud & DevOps': [
    'Docker',
    'Kubernetes',
    'AWS',
    'Google Cloud (GCP)',
    'Azure',
    'Linux',
    'Git',
    'CI/CD',
    'GitHub Actions',
    'Terraform',
    'Nginx',
  ],
  'Mobile Development': [
    'React Native',
    'Flutter',
    'Android (Kotlin)',
    'iOS (Swift)',
  ],
  'Design & Product': [
    'Figma',
    'UI/UX Design',
    'Wireframing',
    'Prototyping',
  ],
};

// Flattened, deduplicated, sorted list
export const ALL_SKILLS = Array.from(
  new Set(Object.values(SKILL_CATEGORIES).flat())
).sort((a, b) => a.localeCompare(b));
