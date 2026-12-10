# Rust npm 패키지 (`reusable-rust-npm-package.yml`)

[English](reusable-rust-npm-package.md) | [한국어](reusable-rust-npm-package.ko.md)

Rust 명령줄 도구를 다섯 환경용으로 빌드해 npm 패키지 하나에 모두 넣습니다. 그래서 어느 환경에서든 `npx <패키지>`로 실행됩니다. 그다음 바로 그 패키지를 환경마다 설치해 실행해 봅니다. 게시는 하지 않습니다. 게시는 호출하는 쪽에서 [`actions/npm-publish-once`](../../actions/npm-publish-once/README.ko.md)로 합니다.

| job                     | 도는 곳                                | 실패하는 경우                                                                                                                                                                                 |
| ----------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `build (<환경>)`        | 환경마다 러너 하나([환경](#환경) 참고) | `cargo build --release --locked` 실패, `--version`이 `package.json` 버전을 출력하지 않음, Linux·Windows 실행 파일이 C 런타임에 동적 연결됨, smoke 시험 실패(Linux는 Alpine 컨테이너 안에서도) |
| `package`               | `ubuntu-24.04`                         | tarball에 실행 파일이나 래퍼가 없음, Windows 외 실행 파일에 실행 권한이 없음                                                                                                                  |
| `install-test (<환경>)` | 환경마다 러너 하나                     | `npm install <tarball>` 실패, `npx <이름> --version`이 버전을 출력하지 않음, 설치한 명령으로 smoke 시험 실패                                                                                  |

## 환경

| 패키지 안 폴더     | Rust target                  | 러너               | 비고                             |
| ------------------ | ---------------------------- | ------------------ | -------------------------------- |
| `bin/linux-x64`    | `x86_64-unknown-linux-musl`  | `ubuntu-24.04`     | 정적 연결, 어느 Linux에서나 실행 |
| `bin/linux-arm64`  | `aarch64-unknown-linux-musl` | `ubuntu-24.04-arm` | 정적 연결, 어느 Linux에서나 실행 |
| `bin/darwin-x64`   | `x86_64-apple-darwin`        | `macos-15-intel`   |                                  |
| `bin/darwin-arm64` | `aarch64-apple-darwin`       | `macos-15`         |                                  |
| `bin/win32-x64`    | `x86_64-pc-windows-msvc`     | `windows-2025`     | C 런타임 정적 연결               |

폴더 이름은 Node.js의 `process.platform-process.arch`라서 래퍼가 이 이름으로 실행 파일을 고릅니다.

## 저장소에 필요한 것

- 이름이 `<이름>`인 Cargo 실행 파일.
- `package.json`: 실행 파일이 `--version`으로 출력하는 것과 같은 버전, `"bin": { "<이름>": "bin/<이름>.js" }`, `files`에 `bin/`. 버전은 workflow를 돌리기 전에 커밋으로 바꿉니다. workflow는 버전을 올리지 않습니다.
- `bin/<이름>.js`: `bin/<process.platform>-<process.arch>/<이름>`(Windows는 `<이름>.exe`)을 같은 인자로 실행하고 그 종료 코드로 끝나는 Node.js 래퍼.
- 커밋된 `Cargo.lock`.
- `.cargo/config.toml`에 `rustflags`를 두지 않습니다. workflow가 target마다 정적 연결 플래그를 넣는데, Cargo는 `RUSTFLAGS`가 있으면 이 플래그를 무시하고, 맞는 `target.<cfg>.rustflags`가 있으면 합칩니다([Cargo 문서](https://doc.rust-lang.org/cargo/reference/config.html#buildrustflags)). 결과가 잘못되면 정적 연결 검사가 잡습니다.
- 선택: Rust 버전을 고정하는 `rust-toolchain.toml`. 없으면 러너마다 미리 설치된 stable Rust를 씁니다.

## 입력

| 입력         | 필수   | 설명                                                                                                                                                                                                   |
| ------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`       | 예     | Cargo 실행 파일 이름이자 npm 명령 이름. 소문자, 숫자, `.`, `_`, `-`.                                                                                                                                   |
| `smoke`      | 아니요 | 실행 파일을 시험하는 bash 스크립트. 저장소 루트에서 `bash -euo pipefail`로 돌고, 시험할 명령의 경로를 `BIN`으로 받습니다(인자 없음). 파일은 `mktemp -d` 폴더에 씁니다. [smoke 시험](#smoke-시험) 참고. |
| `cargo-args` | 아니요 | `cargo build`에 더할 인자(예: `--features x`). 공백으로 나누며 따옴표는 해석하지 않습니다.                                                                                                             |

## 출력

| 출력            | 설명                           |
| --------------- | ------------------------------ |
| `artifact-name` | tarball이 든 artifact 이름.    |
| `tarball`       | artifact 안 tarball 파일 이름. |
| `version`       | `package.json`의 버전.         |

tarball의 `package.json`에는 `gitHead`로 workflow가 돈 커밋이 들어갑니다. `actions/npm-publish-once`는 이 값으로 같은 커밋의 재실행인지 다른 커밋인지 가립니다.

## 쓰는 법

```yaml
name: Release

on:
  workflow_dispatch:
  pull_request:
    paths:
      - 'src/**'
      - 'Cargo.*'
      - 'package.json'
      - 'bin/<이름>.js'
      - '.github/workflows/release.yml'

permissions: {}

jobs:
  build:
    permissions:
      contents: read
    uses: philipseo/actions/.github/workflows/reusable-rust-npm-package.yml@<커밋 SHA> # <태그>
    with:
      name: <이름>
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
      - uses: actions/download-artifact@<커밋 SHA> # <태그>
        with:
          name: ${{ needs.build.outputs.artifact-name }}
      - uses: philipseo/actions/actions/npm-publish-once@<커밋 SHA> # <태그>
        with:
          tarball: ${{ needs.build.outputs.tarball }}
```

`<커밋 SHA>`와 `<태그>`를 얻는 방법은 [보안 검사 문서](reusable-security-scan.ko.md#쓰는-법)와 같습니다. 호출하는 job에 `contents: read`를 주어야 합니다. 불려 간 workflow는 호출한 job보다 권한을 넓힐 수 없습니다.

### smoke 시험

같은 스크립트가 Linux 환경마다 세 번, 나머지 환경마다 두 번 돕니다.

| 도는 곳                       | `BIN`                                         |
| ----------------------------- | --------------------------------------------- |
| `build`, 러너에서             | 빌드한 실행 파일                              |
| `build`, Alpine 안에서(Linux) | 빌드한 실행 파일(컨테이너 안 경로)            |
| `install-test`                | `npm install`이 `node_modules/.bin`에 둔 명령 |

스크립트는 호출하는 workflow에 직접 씁니다. PR 제목이나 브랜치 이름처럼 다른 사람이 정하는 글을 이어 붙여 만들지 않습니다. workflow는 이 스크립트를 코드로 실행합니다.

## 한계

- 다섯 환경은 고정입니다. Linux glibc, 32비트, Windows on Arm 빌드는 없습니다.
- 실행마다 캐시 없이 빌드하므로 몇 분 걸립니다.
- 버전 검사는 `--version` 출력 어디에든 버전이 한 단어로 있는지만 봅니다.
- `build`는 30분, 나머지 job은 10분이 지나면 취소됩니다.
