# Scheduled security scan (`reusable-security-scan-scheduled.yml`)

[English](reusable-security-scan-scheduled.md) | [한국어](reusable-security-scan-scheduled.ko.md)

Scans the default branch on a schedule. The calling repository sets the schedule; this repository runs it daily. The OSV-Scanner and gitleaks jobs in the pull request scan ([reusable-security-scan.yml](reusable-security-scan.md)) look only at what a pull request introduces, so this scan catches newly published vulnerabilities and secrets that match new detection rules while the code stays the same. When it finds a problem, the run fails and GitHub sends a failure notification.

| Job           | Tool                                                 | Fails when                                                                            |
| ------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `osv-scanner` | [OSV-Scanner](https://google.github.io/osv-scanner/) | A lockfile has at least one known vulnerable dependency, or a lockfile cannot be read |
| `gitleaks`    | [gitleaks](https://github.com/gitleaks/gitleaks)     | A current file contains a secret                                                      |

zizmor has a pinned version, so it is checked in the pull request that brings in a new version of the reusable workflow. Semgrep looks only at files changed in a pull request.

## Usage

Add `.github/workflows/security-scheduled.yml` to the repository.

```yaml
name: Scheduled Security Scan

on:
  schedule:
    - cron: '15 8 * * *'
      timezone: 'Asia/Seoul'
  workflow_dispatch:

permissions: {}

jobs:
  security:
    permissions:
      contents: read
    uses: philipseo/actions/.github/workflows/reusable-security-scan-scheduled.yml@<commit SHA> # <tag>
    secrets:
      DISCORD_WEBHOOK_URL: ${{ secrets.DISCORD_WEBHOOK_URL }}
```

- Get `<commit SHA>` and `<tag>` the same way as in the [pull request scan docs](reusable-security-scan.md#usage).
- Change `cron` and `timezone` to the time you want. Avoid the top of the hour: GitHub Actions load peaks then, and runs can be delayed or dropped ([schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)).
- With `workflow_dispatch`, you can run it right away from the Actions tab.
- `DISCORD_WEBHOOK_URL` is optional. Remove the `secrets` block if you do not use Discord.

## Notifications

- Failure notifications for scheduled runs go to the person who last changed the cron in that workflow file. If a disabled schedule is re-enabled, they go to the person who re-enabled it. How you receive them (email or on GitHub) follows your account notification settings ([notifications](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs)).
- Until the problem is fixed, every run sends a failure notification.
- With `DISCORD_WEBHOOK_URL`, the `notify` job also posts to Discord, but only when `osv-scanner` finds vulnerable dependencies (exit 1) or `gitleaks` finds secrets. Tool errors, such as an unreadable lockfile or a network error, fail the run without a Discord message. The message uses [Discord notify](../../actions/discord-notify/README.md).

## Limitations

- In public repositories, scheduled runs are disabled automatically after 60 days without activity.
- In a repository with no dependency file OSV-Scanner can read, such as a lockfile or an SBOM, `osv-scanner` fails.
- Each job is cancelled after 10 minutes.
- `gitleaks` checks only current files. Secrets deleted from current files but still present in earlier commits are not checked.
