# philipseo/actions

[English](README.md) | [한국어](README.ko.md)

Reusable GitHub Actions workflows and Renovate presets for personal projects. A repository adds security checks with a short caller workflow (about 15 lines) and shares the dependency update policy by extending the Renovate preset.

## Background

Small personal repositories rarely get their own security checks or a consistent update policy. This repository keeps both in one place:

- **Reusable workflows** that other repositories call with `uses:`. They contain YAML only and call official actions or container images pinned to a commit SHA or image digest.
- **A Renovate preset** that other repositories extend, so every repository updates dependencies on the same schedule with the same safety delay.

## What's included

| Name                                                     | What it does                                                                                                                                                                                                                                                                                                                                                                                                                        | Docs                                                                                                     |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `.github/workflows/reusable-security-scan.yml`           | On pull requests, runs [zizmor](https://docs.zizmor.sh), [gitleaks](https://github.com/gitleaks/gitleaks), [OSV-Scanner](https://google.github.io/osv-scanner/) and [Semgrep](https://semgrep.dev). gitleaks, OSV-Scanner and Semgrep fail only on findings the pull request introduces. zizmor checks the whole repository, and the scan fails if OSV-Scanner finds no dependency file it can read, such as a lockfile or an SBOM. | [docs/workflows/reusable-security-scan.md](docs/workflows/reusable-security-scan.md)                     |
| `.github/workflows/reusable-security-scan-scheduled.yml` | On a schedule you choose, scans the default branch with OSV-Scanner and gitleaks to catch newly published vulnerabilities and secrets.                                                                                                                                                                                                                                                                                              | [docs/workflows/reusable-security-scan-scheduled.md](docs/workflows/reusable-security-scan-scheduled.md) |
| `actions/discord-notify`                                 | Posts a message to a Discord channel as a bot. The scheduled scan uses it to report findings.                                                                                                                                                                                                                                                                                                                                       | [actions/discord-notify/README.md](actions/discord-notify/README.md)                                     |
| `renovate/default.json`                                  | Renovate preset: update schedule, minimum release age, and SHA and digest pinning.                                                                                                                                                                                                                                                                                                                                                  | [docs/renovate.md](docs/renovate.md)                                                                     |

## Usage

Add a pull request security scan to your repository (`.github/workflows/security.yml`):

```yaml
name: Security Scan

on:
  pull_request:

permissions: {}

jobs:
  security:
    permissions:
      actions: read
      contents: read
      security-events: write
    uses: philipseo/actions/.github/workflows/reusable-security-scan.yml@<commit SHA> # <tag>
```

Pin the commit SHA of the latest release and keep the tag as a comment. This prints both:

```sh
tag=$(gh release view -R philipseo/actions --json tagName -q .tagName)
echo "$(gh api "repos/philipseo/actions/commits/$tag" -q .sha) # $tag"
```

zizmor flags a tag-only reference as unpinned.

Extend the Renovate preset in your `renovate.json`:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>philipseo/actions//renovate/default"]
}
```

With the preset, Renovate opens a pull request that updates the SHA when a new release is published.

## Getting help

Open an issue at [github.com/philipseo/actions/issues](https://github.com/philipseo/actions/issues).

## Maintainers

[@philipseo](https://github.com/philipseo)

## License

[MIT](LICENSE) © Philip Seo
