import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import type {
  FlaskFileEntry,
  GithubRepoStats,
  PaperRecord,
  SiteConfig,
  ToolRecord,
  TreatmentRecord,
} from './src/types/oncocure';
import {
  normalizeGithubSlug,
  validatePaperInput,
  validateToolInput,
  validateTreatmentInput,
} from './src/utils/validation';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.join(ROOT_DIR, 'data');
const FLASK_DIR = path.join(ROOT_DIR, 'flask_app');

const DEFAULT_CONFIG: SiteConfig = {
  githubRepo: 'oncocure/oncocure',
  contactEmail: 'info.oncocure@gmail.com',
  license: 'MIT',
  motto: 'The latest cancer treatments, explained for everyone and open to clinical science.',
};

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJsonFile<T>(filename: string, fallback: T): Promise<T> {
  await ensureDataDir();
  const target = path.join(DATA_DIR, filename);
  try {
    const raw = await fs.readFile(target, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile<T>(filename: string, payload: T): Promise<void> {
  await ensureDataDir();
  const target = path.join(DATA_DIR, filename);
  await fs.writeFile(target, `${JSON.stringify(payload, null, 2)}\n`, 'utf-8');
}

async function collectFlaskFiles(): Promise<FlaskFileEntry[]> {
  const candidatePaths = [
    { rel: 'flask_app/app.py', lang: 'python' },
    { rel: 'flask_app/schemas.py', lang: 'python' },
    { rel: 'flask_app/requirements.txt', lang: 'text' },
    { rel: 'flask_app/templates/index.html', lang: 'html' },
    { rel: 'flask_app/README.md', lang: 'markdown' },
  ];

  const entries: FlaskFileEntry[] = [];
  for (const item of candidatePaths) {
    try {
      const content = await fs.readFile(path.join(ROOT_DIR, item.rel), 'utf-8');
      entries.push({ path: item.rel, language: item.lang, content });
    } catch {
      // Skip if file missing
    }
  }
  return entries;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/registry', async (_req, res) => {
    const [treatments, papers, tools, config] = await Promise.all([
      readJsonFile<TreatmentRecord[]>('treatments.json', []),
      readJsonFile<PaperRecord[]>('papers.json', []),
      readJsonFile<ToolRecord[]>('tools.json', []),
      readJsonFile<SiteConfig>('config.json', DEFAULT_CONFIG),
    ]);
    res.json({ treatments, papers, tools, config });
  });

  app.post('/api/treatments', async (req, res) => {
    const result = validateTreatmentInput(req.body ?? {});
    if (!result.valid || !result.data) {
      res.status(400).json({ error: 'Validation failed', details: result.errors });
      return;
    }

    const record: TreatmentRecord = {
      id: `trt-${crypto.randomUUID().slice(0, 8)}`,
      ...result.data,
      created_at: new Date().toISOString(),
    };
    const items = await readJsonFile<TreatmentRecord[]>('treatments.json', []);
    items.unshift(record);
    await writeJsonFile('treatments.json', items);
    res.status(201).json(record);
  });

  app.delete('/api/treatments/:id', async (req, res) => {
    const items = await readJsonFile<TreatmentRecord[]>('treatments.json', []);
    const next = items.filter((item) => item.id !== req.params.id);
    if (next.length === items.length) {
      res.status(404).json({ error: 'Treatment record not found.' });
      return;
    }
    await writeJsonFile('treatments.json', next);
    res.json({ deleted: req.params.id });
  });

  app.post('/api/papers', async (req, res) => {
    const result = validatePaperInput(req.body ?? {});
    if (!result.valid || !result.data) {
      res.status(400).json({ error: 'Validation failed', details: result.errors });
      return;
    }

    const record: PaperRecord = {
      id: `pap-${crypto.randomUUID().slice(0, 8)}`,
      ...result.data,
      created_at: new Date().toISOString(),
    };
    const items = await readJsonFile<PaperRecord[]>('papers.json', []);
    items.unshift(record);
    await writeJsonFile('papers.json', items);
    res.status(201).json(record);
  });

  app.delete('/api/papers/:id', async (req, res) => {
    const items = await readJsonFile<PaperRecord[]>('papers.json', []);
    const next = items.filter((item) => item.id !== req.params.id);
    if (next.length === items.length) {
      res.status(404).json({ error: 'Paper record not found.' });
      return;
    }
    await writeJsonFile('papers.json', next);
    res.json({ deleted: req.params.id });
  });

  app.post('/api/tools', async (req, res) => {
    const result = validateToolInput(req.body ?? {});
    if (!result.valid || !result.data) {
      res.status(400).json({ error: 'Validation failed', details: result.errors });
      return;
    }

    const record: ToolRecord = {
      id: `tol-${crypto.randomUUID().slice(0, 8)}`,
      ...result.data,
      created_at: new Date().toISOString(),
    };
    const items = await readJsonFile<ToolRecord[]>('tools.json', []);
    items.unshift(record);
    await writeJsonFile('tools.json', items);
    res.status(201).json(record);
  });

  app.delete('/api/tools/:id', async (req, res) => {
    const items = await readJsonFile<ToolRecord[]>('tools.json', []);
    const next = items.filter((item) => item.id !== req.params.id);
    if (next.length === items.length) {
      res.status(404).json({ error: 'Tool record not found.' });
      return;
    }
    await writeJsonFile('tools.json', next);
    res.json({ deleted: req.params.id });
  });

  app.patch('/api/config', async (req, res) => {
    const current = await readJsonFile<SiteConfig>('config.json', DEFAULT_CONFIG);
    const rawRepo = typeof req.body?.githubRepo === 'string' ? req.body.githubRepo : '';
    const normalized = normalizeGithubSlug(rawRepo);
    if (!normalized) {
      res.status(400).json({ error: 'Enter a valid GitHub repository as owner/repo or https://github.com/owner/repo.' });
      return;
    }
    const updated: SiteConfig = {
      ...current,
      githubRepo: normalized,
    };
    await writeJsonFile('config.json', updated);
    res.json(updated);
  });

  app.get('/api/github/stats', async (req, res) => {
    const config = await readJsonFile<SiteConfig>('config.json', DEFAULT_CONFIG);
    const rawRepo = typeof req.query.repo === 'string' ? req.query.repo : config.githubRepo;
    const slug = normalizeGithubSlug(rawRepo);
    if (!slug) {
      res.status(400).json({ error: 'Invalid GitHub repository slug.' });
      return;
    }

    const htmlUrl = `https://github.com/${slug}`;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const response = await fetch(`https://api.github.com/repos/${slug}`, {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'OncoCure-Registry',
        },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!response.ok) {
        const fallback: GithubRepoStats = {
          connected: false,
          repo: slug,
          stars: null,
          forks: null,
          openIssues: null,
          htmlUrl,
          description: null,
          message:
            response.status === 404
              ? 'Repository not yet published on GitHub. Push your repo to enable live stars.'
              : `GitHub API returned status ${response.status}.`,
        };
        res.json(fallback);
        return;
      }

      const data = (await response.json()) as {
        stargazers_count?: number;
        forks_count?: number;
        open_issues_count?: number;
        html_url?: string;
        description?: string | null;
      };
      const payload: GithubRepoStats = {
        connected: true,
        repo: slug,
        stars: typeof data.stargazers_count === 'number' ? data.stargazers_count : 0,
        forks: typeof data.forks_count === 'number' ? data.forks_count : 0,
        openIssues: typeof data.open_issues_count === 'number' ? data.open_issues_count : 0,
        htmlUrl: data.html_url ?? htmlUrl,
        description: data.description ?? null,
      };
      res.json(payload);
    } catch {
      const offline: GithubRepoStats = {
        connected: false,
        repo: slug,
        stars: null,
        forks: null,
        openIssues: null,
        htmlUrl,
        description: null,
        message: 'Live GitHub lookup unavailable in current environment; repository link ready.',
      };
      res.json(offline);
    }
  });

  app.get('/api/flask-bundle', async (_req, res) => {
    const files = await collectFlaskFiles();
    res.json({
      root: FLASK_DIR,
      files,
    });
  });

  app.get('/api/export/github-json', async (_req, res) => {
    const [treatments, papers, tools, config] = await Promise.all([
      readJsonFile<TreatmentRecord[]>('treatments.json', []),
      readJsonFile<PaperRecord[]>('papers.json', []),
      readJsonFile<ToolRecord[]>('tools.json', []),
      readJsonFile<SiteConfig>('config.json', DEFAULT_CONFIG),
    ]);
    res.setHeader('Content-Disposition', 'attachment; filename="oncocure-data-bundle.json"');
    res.json({
      exported_at: new Date().toISOString(),
      config,
      data: {
        treatments,
        papers,
        tools,
      },
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`OncoCure server listening on http://localhost:${port}`);
  });
}

startServer();
