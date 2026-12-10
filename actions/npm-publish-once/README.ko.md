# npm 한 번만 게시 (`actions/npm-publish-once`)

[English](README.md) | [한국어](README.ko.md)

[`reusable-rust-npm-package.yml`](../../docs/workflows/reusable-rust-npm-package.ko.md)이 만든 npm tarball을 버전마다 한 번만 게시하는 composite action입니다. 게시한 뒤 릴리스 실행이 실패해서 다시 돌리면, "이미 있는 버전" 오류로 실패하지 않고 게시를 건너뜁니다.

| 입력           | 필수   | 설명                                                                |
| -------------- | ------ | ------------------------------------------------------------------- |
| `tarball`      | 예     | tarball 경로.                                                       |
| `sha`          | 아니요 | tarball을 빌드한 커밋. 기본값 `github.sha`.                         |
| `dry-run`      | 아니요 | `'true'`면 모든 검사를 하고 게시 직전에 멈춥니다. 기본값 `'false'`. |
| `github-token` | 아니요 | 저장소 태그를 읽을 수 있는 토큰. 기본값 `github.token`.             |

| 출력     | 설명                                       |
| -------- | ------------------------------------------ |
| `result` | `published`, `skipped`, `dry-run` 중 하나. |

## 검사하는 것

아래 순서로 보고, 처음 실패한 곳에서 멈춥니다.

1. npm이 11.5.1 이상인지([신뢰 게시](https://docs.npmjs.com/trusted-publishers)에 필요). action이 Node.js 24.23.0(npm 11.21.3 포함)을 설치합니다.
2. tarball의 `package.json` `gitHead`가 `sha`와 같은지.
3. `v<버전>` 태그가 있으면 `sha`를 가리키는지. annotated 태그는 커밋까지 따라갑니다.
4. 레지스트리의 `<이름>@<버전>` 기록:

| 레지스트리 상태                      | 결과                     |
| ------------------------------------ | ------------------------ |
| 패키지나 버전이 없음                 | 게시(`dry-run`이면 멈춤) |
| 버전이 있고 `gitHead`가 `sha`와 같음 | 건너뜀                   |
| 버전이 있고 `gitHead`가 다름         | 실패                     |
| 버전이 있고 `gitHead`가 없음         | 실패                     |
| 오류 또는 응답 없음                  | 실패                     |

조회는 `npm publish`가 게시할 레지스트리와 같은 곳에 합니다. 레지스트리는 `npm publish --dry-run` 출력에서 읽으므로 스코프별 레지스트리, `scope` 설정, `publishConfig`가 모두 반영됩니다. 그다음 `npm publish <tarball> --access public`을 실행합니다.

## 쓰는 법

이 action을 돌리는 job에는 신뢰 게시용 `id-token: write`와 태그 조회용 `contents: read`가 필요합니다. 먼저 패키지를 저장소에 연결합니다: npmjs.com에서 패키지의 **Settings → Trusted Publisher**를 열고 GitHub Actions를 골라 소유자, 저장소, workflow 파일 이름, environment를 넣습니다.

```yaml
publish:
  needs: build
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

`<커밋 SHA>`와 `<태그>`를 얻는 방법은 [보안 검사 문서](../../docs/workflows/reusable-security-scan.ko.md#쓰는-법)와 같습니다. 게시 job은 저장소 자신의 workflow 파일에 둡니다. npm 신뢰 게시는 workflow 파일 이름 단위로 연결합니다.

## 한계

- 건너뛸지는 레지스트리의 `gitHead`를 믿고 정합니다. 누군가 같은 버전을 손으로, 같은 `gitHead`로 게시하면 action은 자기가 게시한 것으로 봅니다. 첫 신뢰 게시 뒤 npmjs.com에서 토큰 게시를 막아 둡니다.
- 태그는 `v<버전>` 형식이어야 합니다.
- npm이 로그에서 가리는 레지스트리 주소(자격 정보나 경로에 UUID가 든 주소)는 실패합니다.
- 태그나 GitHub 릴리스는 만들지 않습니다.
