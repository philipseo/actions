# 보안 검사 (`reusable-security-scan.yml`)

[English](reusable-security-scan.md) | [한국어](reusable-security-scan.ko.md)

PR마다 네 가지 도구로 검사하고, 문제가 있으면 체크가 실패합니다. gitleaks·OSV-Scanner·Semgrep은 PR이 새로 들여온 문제만 보고, zizmor는 저장소 전체를 봅니다.

| job                    | 도구                                                 | 실패하는 경우                                                                                                                                          |
| ---------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `zizmor`               | [zizmor](https://docs.zizmor.sh)                     | 저장소 전체의 workflow·action 정의·Dependabot 설정 등에 중간 이상 결함(원래 있던 것 포함, [수집 범위](https://docs.zizmor.sh/usage/#input-collection)) |
| `gitleaks`             | [gitleaks](https://github.com/gitleaks/gitleaks)     | PR 커밋(merge 커밋 포함)에 비밀값                                                                                                                      |
| `osv-scanner`          | [OSV-Scanner](https://google.github.io/osv-scanner/) | 잠금 파일에 기준 브랜치에 없던 취약 의존성                                                                                                             |
| `osv-scanner-lockfile` | OSV-Scanner                                          | PR 코드에서 잠금 파일을 찾지 못하거나 읽지 못함                                                                                                        |
| `semgrep`              | [Semgrep](https://semgrep.dev) `p/default`           | 바뀐 파일에 새 코드 패턴 발견                                                                                                                          |

zizmor·OSV-Scanner·Semgrep 발견은 PR의 Files changed 화면에 해당 줄로 표시되고, gitleaks는 job 로그에 규칙·파일·커밋이 나옵니다.

## 쓰는 법

저장소의 PR workflow에 아래 job을 넣습니다. 파일이 없으면 `.github/workflows/security.yml`로 만듭니다. 호출 job에 세 권한이 모두 있어야 합니다(OSV-Scanner 공식 workflow가 선언하고, 중첩 workflow는 호출한 job보다 권한을 넓힐 수 없습니다).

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
    uses: philipseo/actions/.github/workflows/reusable-security-scan.yml@<커밋 SHA> # <태그>
```

최신 릴리스의 커밋 SHA로 고정하고 태그는 주석으로 남깁니다. 아래 명령이 둘을 함께 출력합니다.

```sh
tag=$(gh release view -R philipseo/actions --json tagName -q .tagName)
echo "$(gh api "repos/philipseo/actions/commits/$tag" -q .sha) # $tag"
```

태그만 쓰면 zizmor가 고정되지 않은 참조로 실패시킵니다. [Renovate 공용 설정](../renovate.ko.md)을 쓰면 새 릴리스 때 SHA를 갱신하는 PR이 옵니다.

## 필수 체크

체크 이름은 `<호출 job의 표시 이름> / <job>`입니다. 표시 이름은 호출 job의 `name`이고, 없으면 job id입니다([required status checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/troubleshooting-rules#troubleshooting-required-status-checks)). 위 예시라면 `security / zizmor`, `security / gitleaks`, `security / osv-scanner / osv-scan`, `security / osv-scanner-lockfile`, `security / semgrep`입니다. 호출 job의 표시 이름이나 이 workflow의 job 이름이 바뀌면 필수 체크도 새 이름으로 바꿔야 합니다. 바꾸지 않으면 PR이 옛 이름의 결과를 계속 기다립니다.

## 한계

- `pull_request` 이벤트에서만 동작합니다.
- 잠금 파일이나 SBOM처럼 OSV-Scanner가 읽을 수 있는 의존성 파일이 하나도 없는 저장소는 `osv-scanner-lockfile`이 실패합니다. 첫 잠금 파일을 추가하는 PR은 그 잠금 파일의 취약 의존성을 모두 새 것으로 봅니다.
- `osv-scanner`는 기준 쪽을 base SHA가 아니라 브랜치 이름으로 가져옵니다. 실행 사이 base가 바뀌면 이미 고친 취약점을 새 것으로 잡을 수 있습니다(PR을 최신 base로 갱신하면 풀림).
- `semgrep`의 `p/default`에는 Rust 규칙이 적어 Rust 코드는 거의 검사하지 않습니다. 파일 일부를 파싱하지 못하면 경고만 내고 통과합니다.
- 직접 실행하는 job은 10분이 넘으면 취소됩니다. `osv-scanner`(공식 workflow)에는 이 제한이 적용되지 않고 GitHub 기본값(360분)을 따릅니다.
- 줄 표시는 한 단계에 오류 10개·경고 10개까지만 보입니다. 나머지는 job 로그에서 봅니다.
- 체크가 실패해도 merge는 막지 않습니다. 막으려면 위 «필수 체크»대로 지정합니다.
