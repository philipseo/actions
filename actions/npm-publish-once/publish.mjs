import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { resolve } from 'node:path';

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
const PUBLISH_ARGS = ['--access', 'public'];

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
  const json = execFileSync('tar', ['-xzOf', tarball, 'package/package.json'], {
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

// 레지스트리는 npm이 스코프·`scope` 설정·publishConfig로 고르므로 npm 자신의 dry-run 출력에서 읽는다.
// `--force`가 없으면 이미 있는 버전에서 dry-run이 그 레지스트리를 알리기 전에 실패한다
function publishRegistry() {
  const run = spawnSync(
    'npm',
    [
      'publish',
      tarball,
      ...PUBLISH_ARGS,
      '--dry-run',
      '--force',
      '--loglevel',
      'notice',
    ],
    { encoding: 'utf8' },
  );
  if (run.status !== 0) fail(`npm publish --dry-run failed:\n${run.stderr}`);
  const match = /Publishing to (\S+) with tag/.exec(run.stderr);
  if (!match) fail('could not read the registry from npm publish --dry-run');
  // npm은 로그에서 비밀번호와 경로 속 UUID를 `***`로 가리므로, 가려진 주소로 조회하면 엉뚱한 404를 받는다
  if (match[1].includes('***')) {
    fail(
      `npm redacted the registry URL (${match[1]}); use a registry URL without credentials or UUIDs`,
    );
  }
  return match[1].replace(/\/?$/, '/');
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
// `dir/x.tgz` 같은 상대 경로는 npm이 GitHub 저장소 약칭으로 읽는다
const tarball = resolve(TARBALL);
checkNpmVersion();

const manifest = readManifest();
const { name, version } = manifest;
console.log(`package: ${name}@${version}`);
if (manifest.gitHead !== SHA)
  fail(`gitHead in the tarball is ${manifest.gitHead ?? 'empty'}, not ${SHA}`);

await checkTag(version);

const registry = publishRegistry();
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
  execFileSync('npm', ['publish', tarball, ...PUBLISH_ARGS], {
    stdio: 'inherit',
  });
  setOutput('published');
}
