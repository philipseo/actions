import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const {
  TARBALL,
  SHA,
  DRY_RUN = 'false',
  GH_TOKEN,
  GITHUB_REPOSITORY,
  GITHUB_API_URL = 'https://api.github.com',
  GITHUB_OUTPUT,
} = process.env;

const MIN_NPM = [11, 5, 1];

function fail(message) {
  console.error(`::error::${message}`);
  process.exit(1);
}

function setOutput(result) {
  console.log(`result: ${result}`);
  if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `result=${result}\n`);
}

function checkNpmVersion() {
  const version = execFileSync('npm', ['--version'], {
    encoding: 'utf8',
  }).trim();
  const parts = version.split('.').map(Number);
  for (let i = 0; i < MIN_NPM.length; i++) {
    if (parts[i] > MIN_NPM[i]) return;
    if (parts[i] < MIN_NPM[i])
      fail(
        `npm ${version} is older than ${MIN_NPM.join('.')}, which trusted publishing needs`,
      );
  }
}

function readManifest() {
  const json = execFileSync('tar', ['-xzOf', TARBALL, 'package/package.json'], {
    encoding: 'utf8',
  });
  return JSON.parse(json);
}

async function github(path) {
  const response = await fetch(
    `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/${path}`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${GH_TOKEN}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
    },
  );
  if (response.status === 404) return null;
  if (!response.ok) fail(`GitHub API ${path}: HTTP ${response.status}`);
  return response.json();
}

// 태그가 다른 커밋을 가리키면 게시 뒤 태그 단계에서 실패하므로 게시 전에 멈춘다
async function checkTag(version) {
  const tag = `v${version}`;
  const ref = await github(`git/ref/tags/${encodeURIComponent(tag)}`);
  if (!ref) {
    console.log(`tag ${tag}: none`);
    return;
  }
  let object = ref.object;
  for (let depth = 0; object.type === 'tag' && depth < 5; depth++) {
    object = (await github(`git/tags/${object.sha}`)).object;
  }
  if (object.type !== 'commit' || object.sha !== SHA) {
    fail(`tag ${tag} points to ${object.type} ${object.sha}, not ${SHA}`);
  }
  console.log(`tag ${tag}: ${SHA}`);
}

// npm publish와 같은 순서로 레지스트리를 고른다: 스코프별 설정, 그다음 기본값
function publishRegistry(manifest) {
  if (manifest.publishConfig?.registry) {
    fail(
      'publishConfig.registry is not supported; set the registry in the npm config instead',
    );
  }
  const scope = manifest.name.startsWith('@')
    ? manifest.name.split('/')[0]
    : '';
  const get = (key) =>
    execFileSync('npm', ['config', 'get', key], { encoding: 'utf8' }).trim();
  let registry = scope ? get(`${scope}:registry`) : '';
  if (!registry || registry === 'undefined') registry = get('registry');
  return registry.replace(/\/?$/, '/');
}

async function publishedGitHead(registry, name, version) {
  const url = registry + name.replace('/', '%2f');
  let response;
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } });
  } catch (error) {
    fail(`registry lookup ${url}: ${error.cause?.code ?? error.message}`);
  }
  if (response.status === 404) return { exists: false };
  if (!response.ok) fail(`registry lookup ${url}: HTTP ${response.status}`);
  const packument = await response.json();
  const entry = packument.versions?.[version];
  if (!entry) return { exists: false };
  return { exists: true, gitHead: entry.gitHead };
}

if (!TARBALL || !SHA || !GITHUB_REPOSITORY)
  fail('TARBALL, SHA and GITHUB_REPOSITORY are required');
checkNpmVersion();

const manifest = readManifest();
const { name, version } = manifest;
console.log(`package: ${name}@${version}`);
if (manifest.gitHead !== SHA)
  fail(`gitHead in the tarball is ${manifest.gitHead ?? 'empty'}, not ${SHA}`);

await checkTag(version);

const registry = publishRegistry(manifest);
console.log(`registry: ${registry}`);
const published = await publishedGitHead(registry, name, version);
if (published.exists) {
  if (!published.gitHead)
    fail(`${name}@${version} is already published without gitHead`);
  if (published.gitHead !== SHA)
    fail(
      `${name}@${version} is already published from ${published.gitHead}, not ${SHA}`,
    );
  console.log(`${name}@${version} is already published from ${SHA}`);
  setOutput('skipped');
} else if (DRY_RUN === 'true') {
  console.log(`${name}@${version} is not published; dry run stops here`);
  setOutput('dry-run');
} else {
  execFileSync('npm', ['publish', TARBALL, '--access', 'public'], {
    stdio: 'inherit',
  });
  setOutput('published');
}
