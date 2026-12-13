# Renovate preset

[English](renovate.md) | [한국어](renovate.ko.md)

`renovate/default.json` is the Renovate policy that personal repositories extend. Renovate runs as the Mend-hosted app.

## Usage

Extend it in the repository's `renovate.json`.

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>philipseo/actions//renovate/default"]
}
```

## Policy

| Setting                                               | Value                                                                                                            | Reason                                                                                                                                                                                                                                                                        |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `schedule`                                            | `* 6-10 * * 1` (Monday 06:00–10:59, `timezone: Asia/Seoul`)                                                      | New pull requests arrive once a week in one batch. For free (Community) users the Mend job queue refreshes every 4 hours, so the window is wider than 4 hours to keep that week's run ([noise-reduction](https://docs.renovatebot.com/noise-reduction/#scheduling-renovate)). |
| `minimumReleaseAge`                                   | 7 days                                                                                                           | Skips versions that are pulled shortly after release. Same value as pnpm `minimumReleaseAge`.                                                                                                                                                                                 |
| `helpers:pinGitHubActionDigests`, `docker:pinDigests` | Pull requests that pin actions to SHAs and images to digests                                                     | The code that runs does not change when a tag moves.                                                                                                                                                                                                                          |
| `customManagers` (regex)                              | Updates `ref: '@philipseo/lefthook-config@<version>'` in `lefthook.yml` to the latest tag in `philipseo/toolkit` | Renovate has no Lefthook manager, so the shared hook configs that repositories pin by git tag would not get update pull requests.                                                                                                                                             |

## Schedule exceptions

- **Open pull requests**: updated outside the schedule too (`updateNotScheduled` defaults to `true`). The default `rebaseWhen: auto` rebases only on conflicts, so they do not rerun on every change to main. With automerge, or when the repository requires pull requests to be up to date with the base branch, they rebase on every change to main, unless the base branch on GitHub has a merge queue ([rebaseWhen](https://docs.renovatebot.com/configuration-options/#rebasewhen)).
- **Detected vulnerability fixes**: fix pull requests for vulnerabilities that Renovate learns about from Dependabot alerts skip the schedule and the 7-day wait. Dependabot alerts must be enabled on the repository ([vulnerabilityAlerts](https://docs.renovatebot.com/configuration-options/#vulnerabilityalerts)).
