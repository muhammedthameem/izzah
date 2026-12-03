import { exec, execSync } from 'node:child_process';
import { promisify } from 'node:util';
import { defineConfig, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const execAsync = promisify(exec);
const buildVersion = Date.now().toString(36);

function resolveGitCommit(): string {
  const ciSha =
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.COMMIT_REF ||
    process.env.GITHUB_SHA ||
    process.env.CF_PAGES_COMMIT_SHA ||
    '';
  if (ciSha) return ciSha.trim();
  try {
    return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return buildVersion;
  }
}

const gitCommit = resolveGitCommit();

function versionAndGitSyncPlugin() {
  return {
    name: 'version-and-git-sync',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ version: buildVersion, commit: gitCommit }),
      });
    },
    configureServer(server: ViteDevServer) {
      server.middlewares.use('/__git-main-status', async (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        try {
          const [headRes, remoteRes] = await Promise.all([
            execAsync('git rev-parse HEAD', { timeout: 3000 }),
            execAsync('git ls-remote origin refs/heads/main', { timeout: 4000 }),
          ]);
          const head = headRes.stdout.trim();
          const remote = remoteRes.stdout.trim().split(/\s+/)[0] || '';
          res.end(JSON.stringify({ head, remote }));
        } catch {
          res.end(JSON.stringify({ head: gitCommit, remote: '' }));
        }
      });

      server.middlewares.use('/__git-pull', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ pulled: false }));
          return;
        }
        try {
          const statusRes = await execAsync('git status --porcelain', { timeout: 3000 });
          if (statusRes.stdout.trim()) {
            res.end(JSON.stringify({ pulled: false, reason: 'uncommitted' }));
            return;
          }
          await execAsync('git pull --ff-only origin main', { timeout: 10000 });
          res.end(JSON.stringify({ pulled: true }));
        } catch (err: any) {
          res.end(JSON.stringify({ pulled: false, reason: err?.message || 'pull_failed' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), versionAndGitSyncPlugin()],
  define: {
    __APP_VERSION__: JSON.stringify(buildVersion),
    __APP_COMMIT__: JSON.stringify(gitCommit),
  },
  server: {
    watch: {
      ignored: ['**/*.crdownload', '**/*.tmp', '**/*.part'],
    },
  },
});
