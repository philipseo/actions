# philipseo/actions

[English](README.md) | [한국어](README.ko.md)

Reusable GitHub Actions workflows, actions and a Renovate preset for personal projects. See each document for usage.

## Workflows

| Workflow                               | What it does                                                                                                                            | Docs                                                       |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `reusable-security-scan.yml`           | Checks pull requests with zizmor, gitleaks, OSV-Scanner and Semgrep.                                                                    | [Docs](docs/workflows/reusable-security-scan.md)           |
| `reusable-security-scan-scheduled.yml` | Scans the default branch on a schedule for new vulnerabilities and secrets, and reports them in an issue, and on Discord if configured. | [Docs](docs/workflows/reusable-security-scan-scheduled.md) |
| `reusable-rust-npm-package.yml`        | Builds a Rust command-line tool for five platforms, packs them into one npm package and tests it on each platform.                      | [Docs](docs/workflows/reusable-rust-npm-package.md)        |

## Actions

| Action                   | What it does                                                                                       | Docs                                     |
| ------------------------ | -------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `actions/discord-notify` | Posts a message to a Discord channel as a bot.                                                     | [Docs](actions/discord-notify/README.md) |
| `actions/npm-publish`    | Publishes an npm tarball once per version, and skips it when the same commit already published it. | [Docs](actions/npm-publish/README.md)    |

## Other

| Name                    | What it does                                                                                                           | Docs                     |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| `renovate/default.json` | Renovate preset for the update schedule, minimum release age, SHA and digest pinning, and shared Lefthook config tags. | [Docs](docs/renovate.md) |

## Getting help

Open an issue at [github.com/philipseo/actions/issues](https://github.com/philipseo/actions/issues).

## Maintainers

[@philipseo](https://github.com/philipseo)

## License

[MIT](LICENSE) © Philip Seo
