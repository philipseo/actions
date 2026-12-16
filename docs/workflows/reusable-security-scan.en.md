# Security scan (`reusable-security-scan.yml`)

[한국어](reusable-security-scan.md) | [English](reusable-security-scan.en.md)

Runs four tools on every pull request and fails the check when they find a problem. gitleaks, OSV-Scanner and Semgrep look only at problems the pull request introduces. zizmor looks at the whole repository.

| Job                    | Tool                                                 | Fails when                                                                                                                                                                                                  |
| ---------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `zizmor`               | [zizmor](https://docs.zizmor.sh)                     | Any workflow, action definition, Dependabot config and so on in the repository has a medium or higher finding (including existing ones, [input collection](https://docs.zizmor.sh/usage/#input-collection)) |
| `gitleaks`             | [gitleaks](https://github.com/gitleaks/gitleaks)     | A secret is in the pull request commits (including merge commits)                                                                                                                                           |
| `osv-scanner`          | [OSV-Scanner](https://google.github.io/osv-scanner/) | A lockfile has a vulnerable dependency that the base branch does not have                                                                                                                                   |
| `osv-scanner-lockfile` | OSV-Scanner                                          | The pull request code has no dependency file OSV-Scanner can read, such as a lockfile or an SBOM                                                                                                            |
| `semgrep`              | [Semgrep](https://semgrep.dev) `p/default`           | A changed file has a new code pattern finding                                                                                                                                                               |

zizmor, OSV-Scanner and Semgrep findings appear on the matching lines in the pull request's Files changed view. gitleaks prints the rule, file and commit in the job log.

## Usage

Add the job below to the repository's pull request workflow. If there is none, create `.github/workflows/security.yml`. The caller job needs all three permissions (the official OSV-Scanner workflow declares them, and a nested workflow cannot get more permissions than the job that calls it).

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

With a tag alone, zizmor fails the check for an unpinned reference. With the [Renovate preset](../renovate.en.md), a pull request that updates the SHA arrives with each new release.

## Required checks

Check names are `<caller job display name> / <job>`. The display name is the caller job's `name`, or its job id when there is none ([required status checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/troubleshooting-rules#troubleshooting-required-status-checks)). In the example above they are `security / zizmor`, `security / gitleaks`, `security / osv-scanner / osv-scan`, `security / osv-scanner-lockfile` and `security / semgrep`. If the caller job's display name or a job name in this workflow changes, update the required checks to the new names. Otherwise pull requests keep waiting for results under the old names.

## Limitations

- Works only on the `pull_request` event.
- In a repository with no dependency file OSV-Scanner can read, such as a lockfile or an SBOM, `osv-scanner-lockfile` fails. A pull request that adds the first lockfile treats every vulnerable dependency in it as new.
- `osv-scanner` checks out the base side by branch name, not by base SHA. If the base changes between runs, it can report an already fixed vulnerability as new (updating the pull request to the latest base resolves it).
- Semgrep's `p/default` has few Rust rules, so Rust code is barely checked. If part of a file cannot be parsed, it only warns and passes.
- Jobs that run directly are cancelled after 10 minutes. `osv-scanner` (the official workflow) is not covered by this limit and follows the GitHub default (360 minutes).
- Line annotations show up to 10 errors and 10 warnings per step. See the job log for the rest.
- A failing check does not block merging. To block it, set the checks as described in Required checks.
