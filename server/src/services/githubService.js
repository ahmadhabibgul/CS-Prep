import prisma from '../lib/prisma.js';

export async function getGitHubSummary() {
  const repos = await prisma.gitHubRepo.findMany({
    include: { linkedProject: true },
    orderBy: { lastCommitDate: 'desc' },
  });

  const linked = repos.filter((r) => r.linkedProjectId).length;
  const recent = repos.filter((r) => {
    if (!r.lastCommitDate) return false;
    const days = (Date.now() - new Date(r.lastCommitDate).getTime()) / (1000 * 60 * 60 * 24);
    return days <= 7;
  }).length;

  return {
    totalRepos: repos.length,
    linkedProjects: linked,
    activeThisWeek: recent,
    repos,
  };
}

export async function listRepos() {
  return prisma.gitHubRepo.findMany({
    include: { linkedProject: true },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function createRepo(data) {
  return prisma.gitHubRepo.create({
    data: {
      repoName: data.repoName,
      url: data.url,
      lastCommitDate: data.lastCommitDate ? new Date(data.lastCommitDate) : null,
      linkedProjectId: data.linkedProjectId ?? null,
    },
    include: { linkedProject: true },
  });
}

export async function updateRepo(id, data) {
  return prisma.gitHubRepo.update({
    where: { id },
    data: {
      repoName: data.repoName,
      url: data.url,
      lastCommitDate: data.lastCommitDate !== undefined
        ? data.lastCommitDate ? new Date(data.lastCommitDate) : null
        : undefined,
      linkedProjectId: data.linkedProjectId,
    },
    include: { linkedProject: true },
  });
}

export async function deleteRepo(id) {
  await prisma.gitHubRepo.delete({ where: { id } });
  return true;
}
