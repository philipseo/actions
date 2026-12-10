# npm publish once (`actions/npm-publish-once`)

[English](README.md) | [한국어](README.ko.md)

Composite action that publishes an npm tarball made by [`reusable-rust-npm-package.yml`](../../docs/workflows/reusable-rust-npm-package.md) at most once per version. If the release run fails after publishing, re-running it skips the publish step instead of failing on "version already exists".

| Input          | Required | Description                                                                   |
| -------------- | -------- | ----------------------------------------------------------------------------- |
| `tarball`      | Yes      | Path to the tarball.                                                          |
| `sha`          | No       | Commit the tarball was built from. Defaults to `github.sha`.                  |
| `dry-run`      | No       | `'true'` runs every check and stops before publishing. Defaults to `'false'`. |
| `github-token` | No       | Token that can read the repository's tags. Defaults to `github.token`.        |

| Output   | Description                          |
| -------- | ------------------------------------ |
| `result` | `published`, `skipped` or `dry-run`. |

## What it checks

In order, and it stops at the first failure:

1. npm is 11.5.1 or later (needed for [trusted publishing](https://docs.npmjs.com/trusted-publishers)). The action installs Node.js 24.23.0, which comes with npm 11.21.3.
2. `gitHead` in the tarball's `package.json` equals `sha`.
3. If the tag `v<version>` exists, it points to `sha`. Annotated tags are followed to their commit.
4. The registry's record for `<name>@<version>`:

| Registry has                               | Result                            |
| ------------------------------------------ | --------------------------------- |
| No such package or version                 | Publish (or stop, with `dry-run`) |
| The version, with `gitHead` equal to `sha` | Skip                              |
| The version, with a different `gitHead`    | Fail                              |
| The version, with no `gitHead`             | Fail                              |
| An error, or no answer                     | Fail                              |

It looks up the same registry `npm publish` uses, read from the output of `npm publish --dry-run`, so scope registries, the `scope` setting and `publishConfig` all apply. Then it runs `npm publish <tarball> --access public`.

## Usage

The job that runs this action needs `id-token: write` for trusted publishing and `contents: read` to read tags. Connect the package to the repository first: on npmjs.com, open the package's **Settings → Trusted Publisher**, select GitHub Actions and enter the owner, repository, workflow file name and environment.

```yaml
publish:
  needs: build
  runs-on: ubuntu-24.04
  environment: npm
  permissions:
    contents: read
    id-token: write
  steps:
    - uses: actions/download-artifact@<commit SHA> # <tag>
      with:
        name: ${{ needs.build.outputs.artifact-name }}
    - uses: philipseo/actions/actions/npm-publish-once@<commit SHA> # <tag>
      with:
        tarball: ${{ needs.build.outputs.tarball }}
```

Get `<commit SHA>` and `<tag>` the same way as in the [security scan docs](../../docs/workflows/reusable-security-scan.md#usage). Keep the publish job in the repository's own workflow file: npm trusted publishing is set up per workflow file name.

## Limitations

- The skip decision trusts `gitHead` in the registry. If someone publishes the same version by hand with a matching `gitHead`, the action treats it as its own. Restrict token publishing on npmjs.com after the first trusted publish.
- The tag must be `v<version>`.
- A registry URL that npm masks in its log, one with credentials or a UUID in the path, fails.
- It does not create tags or GitHub releases.
