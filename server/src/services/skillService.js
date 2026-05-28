import prisma from '../lib/prisma.js';
import { serializeModel } from '../lib/json.js';

export async function listSkills(sort = 'weakest') {
  const skills = await prisma.skill.findMany();
  const formatted = skills.map((s) => serializeModel(s));

  if (sort === 'weakest') {
    return formatted.sort((a, b) => a.confidence - b.confidence || a.practiceHours - b.practiceHours);
  }
  if (sort === 'strongest') {
    return formatted.sort((a, b) => b.confidence - a.confidence);
  }
  return formatted.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getSkill(id) {
  const skill = await prisma.skill.findUnique({ where: { id } });
  return serializeModel(skill);
}

export async function createSkill(data) {
  const skill = await prisma.skill.create({
    data: {
      name: data.name,
      category: data.category,
      level: data.level ?? 'beginner',
      confidence: data.confidence ?? 1,
      practiceHours: data.practiceHours ?? 0,
      notes: data.notes ?? null,
    },
  });
  return serializeModel(skill);
}

export async function updateSkill(id, data) {
  const skill = await prisma.skill.update({
    where: { id },
    data: {
      name: data.name,
      category: data.category,
      level: data.level,
      confidence: data.confidence,
      practiceHours: data.practiceHours,
      notes: data.notes,
    },
  });
  return serializeModel(skill);
}

export async function deleteSkill(id) {
  await prisma.skill.delete({ where: { id } });
  return true;
}
