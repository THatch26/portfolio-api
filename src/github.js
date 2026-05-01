const cache = new Map();
const TTL = 5 * 60 * 1000; // 5 minutes

function parseRepoUrl(repoUrl) {
  try {
    const url = new URL(repoUrl);
    const parts = url.pathname.replace(/^\/+|\/+$/g, '').split('/');
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1] };
  } catch {
    return null;
  }
}

export async function fetchRepoData(repoUrl) {
  const cached = cache.get(repoUrl);
  if (cached && Date.now() - cached.timestamp < TTL) {
    return cached.data;
  }

  const parsed = parseRepoUrl(repoUrl);
  if (!parsed) return null;

  try {
    const response = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
      {
        headers: {
          Accept: 'application/vnd.github.v3+json',
          'User-Agent': 'portfolio-api',
        },
      }
    );

    if (!response.ok) return null;

    const json = await response.json();
    const result = {
      stars: json.stargazers_count ?? 0,
      forks: json.forks_count ?? 0,
      open_issues: json.open_issues_count ?? 0,
      last_commit_at: json.updated_at ?? null,
      last_commit_message: null,
      language: json.language ?? null,
      topics: json.topics ?? [],
    };

    cache.set(repoUrl, { data: result, timestamp: Date.now() });
    return result;
  } catch {
    return null;
  }
}

export async function fetchReadme(repoUrl) {
  const parsed = parseRepoUrl(repoUrl);
  if (!parsed) return null;

  try {
    const readmeResponse = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/readme`,
      {
        headers: {
          Accept: 'application/vnd.github.v3+json',
          'User-Agent': 'portfolio-api',
        },
      }
    );

    if (!readmeResponse.ok) return null;

    const readmeJson = await readmeResponse.json();
    const downloadUrl = readmeJson.download_url;
    if (!downloadUrl) return null;

    const rawResponse = await fetch(downloadUrl);
    if (!rawResponse.ok) return null;

    return await rawResponse.text();
  } catch {
    return null;
  }
}

export function clearCache() {
  cache.clear();
}
