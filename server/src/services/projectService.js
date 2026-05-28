import prisma from '../lib/prisma.js';
import { serializeModel, stringifyJsonArray } from '../lib/json.js';

const ARRAY_FIELDS = ['techStack', 'skillTags'];

function formatProject(project) {
  const formatted = serializeModel(project, ARRAY_FIELDS);
  if (project.githubRepos) {
    formatted.githubRepos = project.githubRepos;
  }
  return formatted;
}

export async function getProjectAnalytics() {
  const projects = await prisma.project.findMany();
  const byStatus = { planning: 0, in_progress: 0, completed: 0 };
  const byCategory = {};
  const byDifficulty = { easy: 0, medium: 0, hard: 0 };

  for (const p of projects) {
    byStatus[p.status] = (byStatus[p.status] || 0) + 1;
    byCategory[p.category] = (byCategory[p.category] || 0) + 1;
    byDifficulty[p.difficulty] = (byDifficulty[p.difficulty] || 0) + 1;
  }

  const total = projects.length;
  const completed = byStatus.completed || 0;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    completionRate,
    byStatus,
    byCategory,
    byDifficulty,
  };
}

export async function listProjects() {
  const projects = await prisma.project.findMany({
    include: { githubRepos: true },
    orderBy: { updatedAt: 'desc' },
  });
  return projects.map(formatProject);
}

export async function getProject(id) {
  const project = await prisma.project.findUnique({
    where: { id },
    include: { githubRepos: true },
  });
  return formatProject(project);
}

export async function createProject(data) {
  if (data.featured) {
    await prisma.project.updateMany({ data: { featured: false } });
  }
  const project = await prisma.project.create({
    data: {
      name: data.name,
      category: data.category,
      status: data.status ?? 'planning',
      difficulty: data.difficulty ?? 'medium',
      techStack: stringifyJsonArray(data.techStack),
      githubLink: data.githubLink ?? null,
      liveDemo: data.liveDemo ?? null,
      features: data.features ?? null,
      learnings: data.learnings ?? null,
      improvements: data.improvements ?? null,
      featured: data.featured ?? false,
      skillTags: stringifyJsonArray(data.skillTags),
    },
    include: { githubRepos: true },
  });
  return formatProject(project);
}

export async function updateProject(id, data) {
  if (data.featured) {
    await prisma.project.updateMany({
      where: { id: { not: id } },
      data: { featured: false },
    });
  }
  const project = await prisma.project.update({
    where: { id },
    data: {
      name: data.name,
      category: data.category,
      status: data.status,
      difficulty: data.difficulty,
      techStack: data.techStack !== undefined ? stringifyJsonArray(data.techStack) : undefined,
      githubLink: data.githubLink,
      liveDemo: data.liveDemo,
      features: data.features,
      learnings: data.learnings,
      improvements: data.improvements,
      featured: data.featured,
      skillTags: data.skillTags !== undefined ? stringifyJsonArray(data.skillTags) : undefined,
    },
    include: { githubRepos: true },
  });
  return formatProject(project);
}

export async function deleteProject(id) {
  await prisma.project.delete({ where: { id } });
  return true;
}
