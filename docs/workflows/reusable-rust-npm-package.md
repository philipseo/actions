# Rust npm package (`reusable-rust-npm-package.yml`)

[English](reusable-rust-npm-package.md) | [한국어](reusable-rust-npm-package.ko.md)

Builds a Rust command-line tool for five platforms and packs all of them into one npm package, so `npx <package>` runs on any of them. Then it installs that exact package on each platform and runs it. It does not publish; publish the package from the caller with [`actions/npm-publish-once`](../../actions/npm-publish-once/README.md).

| Job                         | Runs on                                               | Fails when                                                                                                                                                                                                                         |
| --------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `build (<platform>)`        | One runner per platform (see [Platforms](#platforms)) | `cargo build --release --locked` fails, `--version` does not print the `package.json` version, the Linux or Windows binary links to the C runtime dynamically, or the smoke test fails (on Linux, also inside an Alpine container) |
| `package`                   | `ubuntu-24.04`                                        | A binary or the wrapper is missing from the tarball, or a non-Windows binary is not executable in it                                                                                                                               |
| `install-test (<platform>)` | One runner per platform                               | `npm install <tarball>` fails, `npx <name> --version` does not print the version, or the smoke test fails with the installed command                                                                                               |

## Platforms

| Folder in the package | Rust target                  | Runner             | Notes                       |
| --------------------- | ---------------------------- | ------------------ | --------------------------- |
| `bin/linux-x64`       | `x86_64-unknown-linux-musl`  | `ubuntu-24.04`     | Static, runs on any Linux   |
| `bin/linux-arm64`     | `aarch64-unknown-linux-musl` | `ubuntu-24.04-arm` | Static, runs on any Linux   |
| `bin/darwin-x64`      | `x86_64-apple-darwin`        | `macos-15-intel`   |                             |
| `bin/darwin-arm64`    | `aarch64-apple-darwin`       | `macos-15`         |                             |
| `bin/win32-x64`       | `x86_64-pc-windows-msvc`     | `windows-2025`     | C runtime linked statically |

Folder names are `process.platform-process.arch` in Node.js, so the wrapper can pick the binary from them.

## What the repository needs

- A Cargo binary named `<name>`.
- `package.json` with the same version the binary prints for `--version`, `"bin": { "<name>": "bin/<name>.js" }`, and `bin/` in `files`. Change the version in a commit before running the workflow; the workflow does not bump it.
- `bin/<name>.js`, a Node.js wrapper that runs `bin/<process.platform>-<process.arch>/<name>` (`<name>.exe` on Windows) with the same arguments and exits with its exit code.
- `Cargo.lock` committed.
- No `rustflags` in `.cargo/config.toml`. The workflow sets the static linking flags per target, and Cargo ignores them when `RUSTFLAGS` is set and adds them to matching `target.<cfg>.rustflags` ([Cargo docs](https://doc.rust-lang.org/cargo/reference/config.html#buildrustflags)). The static linking check still catches a wrong result.
- Optionally `rust-toolchain.toml` to pin the Rust version. Without it, each runner's preinstalled stable Rust is used.

## Inputs

| Input        | Required | Description                                                                                                                                                                                                                            |
| ------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`       | Yes      | Cargo binary name, also the npm command name. Lowercase letters, digits, `.`, `_` and `-`.                                                                                                                                             |
| `smoke`      | No       | Bash script that tests the binary. It runs with `bash -euo pipefail` from the repository root, and gets the path of the command to test in `BIN` (no arguments). Write files into a `mktemp -d` folder. See [Smoke test](#smoke-test). |
| `cargo-args` | No       | Extra `cargo build` arguments, such as `--features x`. Split on whitespace; quotes are not parsed.                                                                                                                                     |

## Outputs

| Output          | Description                                   |
| --------------- | --------------------------------------------- |
| `artifact-name` | Name of the artifact that holds the tarball.  |
| `tarball`       | File name of the tarball inside the artifact. |
| `version`       | Version from `package.json`.                  |

The tarball's `package.json` has `gitHead` set to the commit the workflow ran on. `actions/npm-publish-once` uses it to tell a re-run of the same commit from a different commit.

## Usage

```yaml
name: Release

on:
  workflow_dispatch:
  pull_request:
    paths:
      - 'src/**'
      - 'Cargo.*'
      - 'package.json'
      - 'bin/<name>.js'
      - '.github/workflows/release.yml'

permissions: {}

jobs:
  build:
    permissions:
      contents: read
    uses: philipseo/actions/.github/workflows/reusable-rust-npm-package.yml@<commit SHA> # <tag>
    with:
      name: <name>
      smoke: |
        out=$(mktemp -d)
        "$BIN" --help > "$out/help.txt"
        test -s "$out/help.txt"

  publish:
    needs: build
    if: ${{ github.event_name == 'workflow_dispatch' && github.ref == 'refs/heads/main' }}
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

Get `<commit SHA>` and `<tag>` the same way as in the [security scan docs](reusable-security-scan.md#usage). The caller job must grant `contents: read`; a called workflow cannot get more permissions than its caller.

### Smoke test

The same script runs three times per Linux platform and twice elsewhere:

| Where                      | `BIN`                                                |
| -------------------------- | ---------------------------------------------------- |
| `build`, on the runner     | The built binary                                     |
| `build`, in Alpine (Linux) | The built binary, inside the container               |
| `install-test`             | The command `npm install` put in `node_modules/.bin` |

Write it in the caller workflow itself. Do not build it from text someone else controls, such as a pull request title or branch name; the workflow runs it as code.

## Limitations

- The five platforms are fixed. There is no Linux glibc build, 32-bit build or Windows on Arm build.
- Each run builds without a cache, so it takes several minutes.
- Version checks look for the version as a word anywhere in the `--version` output.
- Jobs are cancelled after 30 minutes (`build`) or 10 minutes (others).
