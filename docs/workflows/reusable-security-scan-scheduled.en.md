# Scheduled security scan (`reusable-security-scan-scheduled.yml`)

[한국어](reusable-security-scan-scheduled.md) | [English](reusable-security-scan-scheduled.en.md)

Scans the default branch on a schedule. The calling repository sets the schedule; this repository runs it daily. The OSV-Scanner and gitleaks jobs in the pull request scan ([reusable-security-scan.yml](reusable-security-scan.en.md)) look only at what a pull request introduces, so this scan catches newly published vulnerabilities and secrets that match new detection rules while the code stays the same. When it finds a problem, the run fails and GitHub sends a failure notification.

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
      actions: read
      contents: read
      issues: write
    uses: philipseo/actions/.github/workflows/reusable-security-scan-scheduled.yml@<commit SHA> # <tag>
    with:
      language: en
      discord-channel-id: ${{ vars.DISCORD_CHANNEL_ID }}
    secrets:
      DISCORD_BOT_TOKEN: ${{ secrets.DISCORD_BOT_TOKEN }}
```

- Get `<commit SHA>` and `<tag>` the same way as in the [pull request scan docs](reusable-security-scan.en.md#usage).
- Change `cron` and `timezone` to the time you want. Avoid the top of the hour: GitHub Actions load peaks then, and runs can be delayed or dropped ([schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)).
- With `workflow_dispatch`, you can run it right away from the Actions tab.
- `language` is `en` (default) or `ko`. It sets the language of the issue and the Discord message.
- Discord is optional. Without it, remove `discord-channel-id` and the `secrets` block. To set it up, see [Discord notify](../../actions/discord-notify/README.en.md#set-up-a-discord-bot).

## Results

- Findings go to one open issue labeled `security-scan` per calling workflow, with severity, package, version and vulnerability ID for dependencies, and rule, file and line for secrets (the secret value is hidden). Severity follows the CVSS v3 ranges: Critical 9.0+, High 7.0–8.9, Medium 4.0–6.9, Low 0.1–3.9, Unknown without a score ([CVSS v3.1](https://www.first.org/cvss/v3.1/specification-document#Qualitative-Severity-Rating-Scale)).
- While findings remain, each run updates the same issue. A run with no findings closes it, and the next findings open a new issue. The workflow finds its issue by a hidden marker in the body, so other issues with the same label are left alone. Report jobs of the same calling workflow run one at a time, and a run skips the report when a newer run of the same calling workflow exists (`actions: read` is needed for this check). If that newer run fails, the report waits for the next run. Only runs on the default branch update the issue; a manual run on another branch scans without reporting.
- With Discord set up, each run with findings posts the secrets (rule and location, up to 5), the vulnerable packages with counts per severity (up to 5), and a link to the issue.
- If a scanner fails with a tool error (for example, no readable dependency file or a network error), the run fails and the issue is not changed.

## Notifications

- Failure notifications for scheduled runs go to the person who last changed the cron in that workflow file. If a disabled schedule is re-enabled, they go to the person who re-enabled it. How you receive them (email or on GitHub) follows your account notification settings ([notifications](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs)).
- Until the problem is fixed, every run sends a failure notification.

## Limitations

- In public repositories, scheduled runs are disabled automatically after 60 days without activity.
- In a repository with no dependency file OSV-Scanner can read, such as a lockfile or an SBOM, `osv-scanner` fails.
- Each job is cancelled after 10 minutes.
- If the tables would make the issue too long, the rest are left out and the issue says how many. The full results are in the run artifacts `security-scan-osv` and `security-scan-gitleaks`, kept for 30 days.
- In a public repository, anyone can read the issue, including where a secret was found. Public run logs show the same.
- `gitleaks` checks only current files. Secrets deleted from current files but still present in earlier commits are not checked.
