import { getProfile, getSkills, getTimeline, getProjects } from '../config.js';
import { fetchRepoData, fetchReadme } from '../github.js';
import { marked } from 'marked';

export default async function contentRoutes(fastify) {
  fastify.get('/api/profile', async () => {
    return getProfile();
  });

  fastify.get('/api/skills', async () => {
    const skills = getSkills();
    const grouped = { frontend: [], backend: [], devops: [] };
    for (const skill of skills) {
      const { category, ...rest } = skill;
      if (grouped[category]) {
        grouped[category].push(rest);
      }
    }
    return grouped;
  });

  fastify.get('/api/timeline', async () => {
    const timeline = getTimeline();
    return [...timeline].sort((a, b) => {
      if (a.start_date > b.start_date) return -1;
      if (a.start_date < b.start_date) return 1;
      return 0;
    });
  });

  fastify.get('/api/projects', async () => {
    const projects = getProjects();
    const enriched = await Promise.all(
      projects.map(async (project) => {
        const stats = await fetchRepoData(project.repo_url);
        return { ...project, stats };
      })
    );
    return enriched;
  });

  fastify.get('/api/projects/:slug', async (request, reply) => {
    const { slug } = request.params;
    const projects = getProjects();
    const project = projects.find((p) => p.slug === slug);
    if (!project) {
      return reply.code(404).send({ error: 'Project not found' });
    }

    const stats = await fetchRepoData(project.repo_url);
    const readmeRaw = await fetchReadme(project.repo_url);
    const readmeHtml = readmeRaw ? marked.parse(readmeRaw) : null;

    return { ...project, stats, readme_html: readmeHtml };
  });
}
