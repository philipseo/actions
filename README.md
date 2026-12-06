# philipseo/actions

[English](README.md) | [한국어](README.ko.md)

Reusable GitHub Actions workflows and Renovate presets for personal projects. A repository adds security checks with a short caller workflow (about 15 lines) and shares the dependency update policy by extending the Renovate preset.

## Background

Small personal repositories rarely get their own security checks or a consistent update policy. This repository keeps both in one place:

- **Reusable workflows** that other repositories call with `uses:`. They contain YAML only and call official actions or container images pinned to a commit SHA or image digest.
- **A Renovate preset** that other repositories extend, so every repository updates dependencies on the same schedule with the same safety delay.

## What's included

| Name                                                     | What it does                                                                                                                                                                                                                                                                                                                                                                                                               | Docs                                                                                                     |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `.github/workflows/reusable-security-scan.yml`           | On pull requests, runs [zizmor](https://docs.zizmor.sh) 1.33.1, [gitleaks](https://github.com/gitleaks/gitleaks) 8.30.1, [OSV-Scanner](https://google.github.io/osv-scanner/) 2.7.1 and [Semgrep](https://semgrep.dev) 1.187.0. gitleaks, OSV-Scanner and Semgrep fail only on findings the pull request introduces. zizmor checks the whole repository, and the scan fails if OSV-Scanner cannot find or read a lockfile. | [docs/workflows/reusable-security-scan.md](docs/workflows/reusable-security-scan.md)                     |
| `.github/workflows/reusable-security-scan-scheduled.yml` | On a schedule you choose, scans the default branch with OSV-Scanner and gitleaks to catch newly published vulnerabilities and secrets.                                                                                                                                                                                                                                                                                     | [docs/workflows/reusable-security-scan-scheduled.md](docs/workflows/reusable-security-scan-scheduled.md) |
| `renovate/default.json`                                  | Renovate preset: weekly on Monday morning (Asia/Seoul), 7-day minimum release age, actions pinned to SHAs and images to digests.                                                                                                                                                                                                                                                                                           | [docs/renovate.md](docs/renovate.md)                                                                     |

## Usage

Add a pull request security scan to your repository (`.github/workflows/security.yml`):

```yaml
name: Security

on:
  pull_request:

permissions: {}

jobs:
  security:
    permissions:
      actions: read
      contents: read
      security-events: write
    uses: philipseo/actions/.github/workflows/reusable-security-scan.yml@<commit SHA of the tag> # v0.3.0
```

Get the commit SHA with `gh api repos/philipseo/actions/commits/v0.3.0 -q .sha`. zizmor flags a tag-only reference as unpinned.

Extend the Renovate preset in your `renovate.json`:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>philipseo/actions//renovate/default"]
}
```

With the preset, Renovate opens a pull request that updates the SHA when a new release is published.

## Performance

In this repository's pull requests #97–#101, each security job finished in 5–26 seconds, and the jobs run in parallel. On private repositories, GitHub rounds each job up to a whole minute, so one pull request scan uses about 5 billable minutes ([pricing](https://docs.github.com/en/billing/reference/actions-minute-multipliers)).

## Getting help

Open an issue at [github.com/philipseo/actions/issues](https://github.com/philipseo/actions/issues).

## Maintainers

[@philipseo](https://github.com/philipseo)

## License

[MIT](LICENSE) © Philip Seo
