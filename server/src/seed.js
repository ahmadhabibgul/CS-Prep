import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SKILLS = [
  { name: 'Python Fundamentals', category: 'python', level: 'intermediate', confidence: 6, practiceHours: 24 },
  { name: 'Object-Oriented Programming', category: 'oop', level: 'beginner', confidence: 4, practiceHours: 10 },
  { name: 'SQL & Databases', category: 'sql', level: 'beginner', confidence: 3, practiceHours: 6 },
  { name: 'HTML/CSS/JavaScript', category: 'web', level: 'intermediate', confidence: 5, practiceHours: 18 },
  { name: 'Networking Basics', category: 'networking', level: 'beginner', confidence: 2, practiceHours: 4 },
  { name: 'Cybersecurity Fundamentals', category: 'security', level: 'beginner', confidence: 2, practiceHours: 3 },
];

async function main() {
  const existing = await prisma.skill.count();
  if (existing > 0) {
    console.log('Database already seeded, skipping.');
    return;
  }

  for (const skill of SKILLS) {
    await prisma.skill.create({ data: skill });
  }

  const now = new Date();
  const start = new Date(now);
  const day = start.getDay();
  const diff = start.getDate() - day + (day === 0 ? -6 : 1);
  start.setDate(diff);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  const phase =
    start.getMonth() === 5 ? 'June'
    : start.getMonth() === 6 ? 'July'
    : start.getMonth() === 7 ? 'August'
    : 'September';

  const weekPlan = await prisma.weeklyPlan.create({
    data: {
      weekNumber: Math.ceil((start.getDate()) / 7),
      startDate: start,
      endDate: end,
      phase,
      focusTopics: JSON.stringify(['Python', 'Git', 'Problem Solving']),
      plannedHours: 15,
      status: 'in_progress',
      dailyBreakdowns: {
        create: [
          { day: 'Monday', plannedHours: 3, topics: JSON.stringify(['Python loops']) },
          { day: 'Wednesday', plannedHours: 3, topics: JSON.stringify(['Git branching']) },
          { day: 'Friday', plannedHours: 3, topics: JSON.stringify(['LeetCode easy']) },
          { day: 'Saturday', plannedHours: 6, topics: JSON.stringify(['Mini project']) },
        ],
      },
    },
  });

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(12, 0, 0, 0);

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  await prisma.dailyLog.createMany({
    data: [
      {
        date: yesterday,
        studyHours: 2.5,
        topics: JSON.stringify(['Python', 'Git']),
        codingDone: true,
        projectWorkDone: false,
        productivityScore: 7,
        energyLevel: 'medium',
        notes: 'Reviewed functions and practiced git commits.',
        weeklyPlanId: weekPlan.id,
      },
      {
        date: today,
        studyHours: 1.5,
        topics: JSON.stringify(['SQL']),
        codingDone: true,
        projectWorkDone: false,
        productivityScore: 6,
        energyLevel: 'low',
        notes: 'Short session on SELECT queries.',
        weeklyPlanId: weekPlan.id,
      },
    ],
  });

  const project = await prisma.project.create({
    data: {
      name: 'Study Tracker CLI',
      category: 'python',
      status: 'in_progress',
      difficulty: 'medium',
      techStack: JSON.stringify(['Python', 'SQLite']),
      githubLink: 'https://github.com/example/study-tracker-cli',
      features: 'Log study hours from the terminal with weekly summaries.',
      learnings: 'Practiced file I/O and argparse.',
      featured: true,
      skillTags: JSON.stringify([]),
    },
  });

  await prisma.project.create({
    data: {
      name: 'Personal Portfolio',
      category: 'web',
      status: 'planning',
      difficulty: 'medium',
      techStack: JSON.stringify(['React', 'TailwindCSS']),
      features: 'Showcase CS prep projects and skills.',
    },
  });

  await prisma.gitHubRepo.create({
    data: {
      repoName: 'study-tracker-cli',
      url: 'https://github.com/example/study-tracker-cli',
      lastCommitDate: new Date(),
      linkedProjectId: project.id,
    },
  });

  const plan = await prisma.weeklyPlan.findUnique({ where: { id: weekPlan.id } });
  const logs = await prisma.dailyLog.findMany({
    where: { weeklyPlanId: weekPlan.id },
  });
  const completedHours = Math.round(logs.reduce((s, l) => s + l.studyHours, 0));
  await prisma.weeklyPlan.update({
    where: { id: weekPlan.id },
    data: { completedHours, status: 'in_progress' },
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
