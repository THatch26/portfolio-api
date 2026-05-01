import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const ProfileSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  tagline: z.string().min(1),
  bio: z.string().min(1),
  location: z.string().min(1),
  avatar_url: z.string().url(),
  links: z.object({
    github: z.string().url(),
    linkedin: z.string().url(),
    email: z.string().email(),
  }),
});

const SkillSchema = z.object({
  name: z.string().min(1),
  category: z.enum(['frontend', 'backend', 'devops']),
  proficiency: z.number().min(1).max(5),
  years: z.number().min(0),
});

const TimelineEntrySchema = z.object({
  id: z.string().min(1),
  type: z.enum(['work', 'education']),
  title: z.string().min(1),
  company: z.string().min(1),
  location: z.string().min(1),
  start_date: z.string().min(1),
  end_date: z.string().nullable(),
  description: z.string().min(1),
  technologies: z.array(z.string()),
});

const ProjectSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  tech: z.array(z.string()),
  repo_url: z.string().url(),
  featured: z.boolean(),
});

const DATA_DIR = path.resolve('data');

function readJsonFile(filename) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Data file not found: ${filePath}`);
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err instanceof SyntaxError) {
      throw new Error(`Invalid JSON in ${filePath}: ${err.message}`);
    }
    throw err;
  }
}

let profile = null;
let skills = null;
let timeline = null;
let projects = null;

export function loadData() {
  const profileData = readJsonFile('profile.json');
  const skillsData = readJsonFile('skills.json');
  const timelineData = readJsonFile('timeline.json');
  const projectsData = readJsonFile('projects.json');

  const parsedProfile = ProfileSchema.safeParse(profileData);
  if (!parsedProfile.success) {
    throw new Error(
      `Invalid profile.json: ${parsedProfile.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ')}`
    );
  }
  profile = parsedProfile.data;

  const parsedSkills = z.array(SkillSchema).safeParse(skillsData);
  if (!parsedSkills.success) {
    throw new Error(
      `Invalid skills.json: ${parsedSkills.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ')}`
    );
  }
  skills = parsedSkills.data;

  const parsedTimeline = z.array(TimelineEntrySchema).safeParse(timelineData);
  if (!parsedTimeline.success) {
    throw new Error(
      `Invalid timeline.json: ${parsedTimeline.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ')}`
    );
  }
  timeline = parsedTimeline.data;

  const parsedProjects = z.array(ProjectSchema).safeParse(projectsData);
  if (!parsedProjects.success) {
    throw new Error(
      `Invalid projects.json: ${parsedProjects.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ')}`
    );
  }
  projects = parsedProjects.data;
}

export function getProfile() {
  return profile;
}

export function getSkills() {
  return skills;
}

export function getTimeline() {
  return timeline;
}

export function getProjects() {
  return projects;
}
