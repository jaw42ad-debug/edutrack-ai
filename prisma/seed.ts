import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ============ USERS ============
  const adminPass = await bcrypt.hash('admin123', 10);
  const studentPass = await bcrypt.hash('student123', 10);
  const parentPass = await bcrypt.hash('parent123', 10);
  const authorityPass = await bcrypt.hash('authority123', 10);

  // Canton
  const canton = await prisma.canton.upsert({
    where: { code: 'BE' },
    update: {},
    create: { name: 'Kanton Bern', code: 'BE', country: 'Switzerland' },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@edutrack.ai' },
    update: {},
    create: {
      email: 'admin@edutrack.ai',
      password: adminPass,
      name: 'System Admin',
      role: 'ADMIN',
    },
  });

  const student = await prisma.user.upsert({
    where: { email: 'student@edutrack.ai' },
    update: {},
    create: {
      email: 'student@edutrack.ai',
      password: studentPass,
      name: 'Lukas Müller',
      role: 'STUDENT',
    },
  });

  await prisma.studentProfile.upsert({
    where: { userId: student.id },
    update: {},
    create: {
      userId: student.id,
      visualScore: 75,
      auditoryScore: 45,
      kinestheticScore: 80,
      preferredSession: 'BURST',
      focusMinutes: 25,
      feedbackStyle: 'SOCRATIC',
      motivationType: 'INTRINSIC',
      isCalibrated: true,
      calibratedAt: new Date(),
      gradeLevel: 'Grade 9',
      curriculum: 'Lehrplan 21',
    },
  });

  const parent = await prisma.user.upsert({
    where: { email: 'parent@edutrack.ai' },
    update: {},
    create: {
      email: 'parent@edutrack.ai',
      password: parentPass,
      name: 'Anna Müller',
      role: 'PARENT',
    },
  });

  await prisma.parentLink.upsert({
    where: { parentId_childId: { parentId: parent.id, childId: student.id } },
    update: {},
    create: { parentId: parent.id, childId: student.id },
  });

  await prisma.user.upsert({
    where: { email: 'authority@edutrack.ai' },
    update: {},
    create: {
      email: 'authority@edutrack.ai',
      password: authorityPass,
      name: 'Inspector Schmidt',
      role: 'AUTHORITY',
      cantonId: canton.id,
    },
  });

  // ============ SUBJECTS ============
  const subjectsData = [
    { name: 'Mathematics', code: 'MATH', icon: '📐', color: '#3b82f6', description: 'Algebra, geometry, calculus' },
    { name: 'Physics', code: 'PHYS', icon: '⚛️', color: '#8b5cf6', description: 'Mechanics, thermodynamics, waves' },
    { name: 'Languages', code: 'LANG', icon: '📚', color: '#10b981', description: 'German, English, French' },
    { name: 'Natural Sciences', code: 'SCI', icon: '🌿', color: '#059669', description: 'Biology, chemistry, ecology' },
    { name: 'Social Studies', code: 'SOC', icon: '🌍', color: '#f59e0b', description: 'History, geography, ethics' },
  ];

  const subjects: Record<string, any> = {};
  for (const s of subjectsData) {
    const subject = await prisma.subject.upsert({
      where: { code: s.code },
      update: s,
      create: s,
    });
    subjects[s.code] = subject;
  }

  // ============ COMPETENCIES (Lehrplan 21 sample) ============
  const competenciesData = [
    { code: 'MA.1.A.1', subjectCode: 'MATH', title: 'Understand quadratic functions', category: 'Hard Skill' },
    { code: 'MA.1.A.2', subjectCode: 'MATH', title: 'Apply the quadratic formula', category: 'Hard Skill' },
    { code: 'MA.1.A.3', subjectCode: 'MATH', title: 'Identify vertex and axis of symmetry', category: 'Hard Skill' },
    { code: 'MA.1.B.1', subjectCode: 'MATH', title: 'Critical reasoning in algebra', category: 'Soft Skill' },
    { code: 'PH.2.A.1', subjectCode: 'PHYS', title: 'Apply Newton\'s laws of motion', category: 'Hard Skill' },
    { code: 'PH.2.A.2', subjectCode: 'PHYS', title: 'Calculate kinetic and potential energy', category: 'Hard Skill' },
    { code: 'LA.1.A.1', subjectCode: 'LANG', title: 'Read and analyze texts', category: 'Hard Skill' },
    { code: 'LA.1.B.1', subjectCode: 'LANG', title: 'Express ideas clearly in writing', category: 'Soft Skill' },
  ];

  const competencies: Record<string, any> = {};
  for (const c of competenciesData) {
    const comp = await prisma.competency.upsert({
      where: { code: c.code },
      update: {},
      create: {
        code: c.code,
        title: c.title,
        category: c.category,
        subjectId: subjects[c.subjectCode].id,
      },
    });
    competencies[c.code] = comp;
  }

  // ============ MODULES ============
  const modulesData = [
    {
      slug: 'quadratics-intro-vertex',
      subjectCode: 'MATH',
      title: 'Quadratics: Intro & Vertex',
      description: 'Master quadratic functions, the vertex form, and how to find the axis of symmetry.',
      order: 1,
      difficulty: 'intermediate',
      estimatedMinutes: 45,
      videoTitle: 'Introduction to Quadratic Functions',
      contentMarkdown: `# Quadratic Functions

A **quadratic function** is a polynomial function of degree 2, written in the standard form:

$$f(x) = ax^2 + bx + c$$

where $a \\neq 0$.

## Key Features

- **Parabola shape**: The graph is a U-shaped curve
- **Vertex**: The highest or lowest point of the parabola
- **Axis of symmetry**: A vertical line that divides the parabola into two mirror images

## Vertex Form

The vertex form makes the vertex easy to identify:

$$f(x) = a(x - h)^2 + k$$

where $(h, k)$ is the vertex.

## Finding the Vertex from Standard Form

Given $f(x) = ax^2 + bx + c$, the vertex x-coordinate is:

$$x = -\\frac{b}{2a}$$

Then substitute back to find the y-coordinate.

## Example

Given $f(x) = 2x^2 - 8x + 6$:
- $a = 2$, $b = -8$, $c = 6$
- Vertex x: $x = -(-8)/(2 \\cdot 2) = 2$
- Vertex y: $f(2) = 2(4) - 16 + 6 = -2$
- **Vertex: $(2, -2)$**`,
      competencyCodes: ['MA.1.A.1', 'MA.1.A.2', 'MA.1.A.3'],
      assessments: [
        {
          type: 'MCQ' as const,
          title: 'Quadratics: Quick Check',
          totalPoints: 100,
          questions: [
            {
              id: 'q1',
              type: 'mcq',
              question: 'What is the standard form of a quadratic function?',
              options: ['f(x) = ax + b', 'f(x) = ax² + bx + c', 'f(x) = a/x + b', 'f(x) = aˣ + b'],
              correctAnswer: 1,
              explanation: 'The standard form is f(x) = ax² + bx + c where a ≠ 0.',
            },
            {
              id: 'q2',
              type: 'mcq',
              question: 'For f(x) = 2x² - 8x + 6, what is the x-coordinate of the vertex?',
              options: ['x = -2', 'x = 2', 'x = 4', 'x = -4'],
              correctAnswer: 1,
              explanation: 'x = -b/(2a) = -(-8)/(2·2) = 8/4 = 2.',
            },
            {
              id: 'q3',
              type: 'mcq',
              question: 'Which of these is the vertex form?',
              options: ['f(x) = ax² + bx + c', 'f(x) = a(x - h)² + k', 'f(x) = ax² + k', 'f(x) = (x + h)(x + k)'],
              correctAnswer: 1,
              explanation: 'Vertex form is f(x) = a(x - h)² + k where (h, k) is the vertex.',
            },
            {
              id: 'q4',
              type: 'mcq',
              question: 'If a > 0 in a quadratic function, the parabola:',
              options: ['Opens downward', 'Opens upward', 'Is a horizontal line', 'Is a circle'],
              correctAnswer: 1,
              explanation: 'When a > 0, the parabola opens upward (smiley face shape).',
            },
          ],
        },
        {
          type: 'HANDWRITTEN' as const,
          title: 'Cognitive Proof — Solve by Hand',
          totalPoints: 100,
          questions: [
            {
              id: 'h1',
              type: 'handwritten',
              question: 'Find the vertex of f(x) = 2x² - 8x + 6 by completing the square. Show all your steps.',
              expectedAnswer: 'Vertex at (2, -2)',
            },
          ],
        },
      ],
    },
    {
      slug: 'newtons-laws-motion',
      subjectCode: 'PHYS',
      title: 'Newton\'s Laws of Motion',
      description: 'Understand the three fundamental laws that describe how objects move.',
      order: 1,
      difficulty: 'intermediate',
      estimatedMinutes: 50,
      videoTitle: 'Newton\'s Three Laws Explained',
      contentMarkdown: `# Newton's Laws of Motion

## First Law (Inertia)
An object at rest stays at rest, and an object in motion continues at constant velocity, unless acted upon by a net external force.

## Second Law
$$F = ma$$
The force on an object equals its mass times acceleration.

## Third Law
For every action, there is an equal and opposite reaction.

## Worked Example
A 5 kg object accelerates at 3 m/s². Force = 5 × 3 = **15 N**.`,
      competencyCodes: ['PH.2.A.1'],
      assessments: [
        {
          type: 'MCQ' as const,
          title: 'Newton\'s Laws Check',
          totalPoints: 100,
          questions: [
            {
              id: 'p1',
              type: 'mcq',
              question: 'Which law states F = ma?',
              options: ['First Law', 'Second Law', 'Third Law', 'Law of Gravity'],
              correctAnswer: 1,
              explanation: 'Newton\'s Second Law: F = ma.',
            },
            {
              id: 'p2',
              type: 'mcq',
              question: 'A 10 kg object accelerates at 2 m/s². What is the force?',
              options: ['5 N', '12 N', '20 N', '8 N'],
              correctAnswer: 2,
              explanation: 'F = ma = 10 × 2 = 20 N.',
            },
          ],
        },
      ],
    },
    {
      slug: 'algebraic-structures',
      subjectCode: 'MATH',
      title: 'Algebraic Structures',
      description: 'Foundation of algebra: variables, expressions, and equations.',
      order: 0,
      difficulty: 'beginner',
      estimatedMinutes: 30,
      contentMarkdown: '# Algebraic Structures\n\nVariables, constants, expressions, equations.',
      competencyCodes: ['MA.1.B.1'],
      assessments: [],
    },
    {
      slug: 'reading-comprehension',
      subjectCode: 'LANG',
      title: 'Reading Comprehension Strategies',
      description: 'Active reading, inference, and critical analysis.',
      order: 1,
      difficulty: 'intermediate',
      estimatedMinutes: 40,
      contentMarkdown: '# Reading Comprehension\n\nStrategies for active reading.',
      competencyCodes: ['LA.1.A.1', 'LA.1.B.1'],
      assessments: [],
    },
  ];

  for (const m of modulesData) {
    const module = await prisma.module.upsert({
      where: { slug: m.slug },
      update: {},
      create: {
        slug: m.slug,
        title: m.title,
        description: m.description,
        order: m.order,
        difficulty: m.difficulty,
        estimatedMinutes: m.estimatedMinutes,
        videoTitle: m.videoTitle,
        contentMarkdown: m.contentMarkdown,
        subjectId: subjects[m.subjectCode].id,
      },
    });

    // Link competencies
    for (const compCode of m.competencyCodes) {
      if (competencies[compCode]) {
        await prisma.moduleCompetency.upsert({
          where: { moduleId_competencyId: { moduleId: module.id, competencyId: competencies[compCode].id } },
          update: {},
          create: { moduleId: module.id, competencyId: competencies[compCode].id },
        });
      }
    }

    // Create assessments
    for (let i = 0; i < m.assessments.length; i++) {
      const a = m.assessments[i];
      await prisma.assessment.create({
        data: {
          moduleId: module.id,
          type: a.type,
          title: a.title,
          totalPoints: a.totalPoints,
          order: i,
          questionsJson: JSON.stringify(a.questions),
        },
      });
    }
  }

  console.log('✅ Seed complete!');
  console.log('\n📋 Login credentials:');
  console.log('  Admin:     admin@edutrack.ai     / admin123');
  console.log('  Student:   student@edutrack.ai   / student123');
  console.log('  Parent:    parent@edutrack.ai    / parent123');
  console.log('  Authority: authority@edutrack.ai / authority123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
