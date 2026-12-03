# philipseo/actions

javascript 환경에서 재사용 가능한 github action과 workflow를 모아둔 곳 입니다.

## 보안 검사 workflow

PR마다 네 가지를 검사하고, 문제가 있으면 체크가 실패합니다. gitleaks·OSV-Scanner·Semgrep은 PR이 새로 들여온 문제만 보고, zizmor는 저장소의 workflow 전체를 봅니다.

| job           | 도구                                                 | 실패하는 경우                                                       |
| ------------- | ---------------------------------------------------- | ------------------------------------------------------------------- |
| `zizmor`      | [zizmor](https://docs.zizmor.sh)                     | `.github/` workflow·action 전체에 중간 이상 결함(원래 있던 것 포함) |
| `gitleaks`    | [gitleaks](https://github.com/gitleaks/gitleaks)     | PR 커밋(merge 커밋 포함)에 비밀값                                   |
| `osv-scanner` | [OSV-Scanner](https://google.github.io/osv-scanner/) | 잠금 파일에 기준 브랜치에 없던 취약 의존성                          |
| `semgrep`     | [Semgrep](https://semgrep.dev) `p/default`           | 바뀐 파일에 새 코드 패턴 발견                                       |

zizmor·OSV-Scanner·Semgrep 발견은 PR의 Files changed 화면에 해당 줄로 표시되고, gitleaks는 job 로그에 규칙·파일·커밋이 나옵니다.

### 쓰는 법

저장소에 `.github/workflows/security.yml`을 둡니다. 호출 job에 세 권한이 모두 있어야 합니다(OSV-Scanner 공식 workflow가 선언하고, 중첩 workflow는 호출한 job보다 권한을 넓힐 수 없습니다).

```yaml
name: Security

on:
  pull_request:

permissions: {}

jobs:
  security:
    permissions:
      actions: read
      contents: read
      security-events: write
    uses: philipseo/actions/.github/workflows/security.yml@<태그의 커밋 SHA> # v0.3.0
```

`<태그의 커밋 SHA>`는 `gh api repos/philipseo/actions/commits/v0.3.0 -q .sha`로 확인합니다. 태그만 쓰면 zizmor가 고정되지 않은 참조로 실패시킵니다. 아래 Renovate 공용 설정을 쓰면 새 릴리스 때 SHA를 갱신하는 PR이 옵니다.

### 한계

- `pull_request` 이벤트에서만 동작합니다.
- 잠금 파일이 없는 저장소는 `osv-scanner`가 실패합니다. 첫 잠금 파일을 추가하는 PR도 실패합니다.
- `osv-scanner`는 기준 쪽을 base SHA가 아니라 브랜치 이름으로 가져옵니다. 실행 사이 base가 바뀌면 이미 고친 취약점을 새 것으로 잡을 수 있습니다(PR을 최신 base로 갱신하면 풀림).
- `semgrep`의 `p/default`에는 Rust 규칙이 적어 Rust 코드는 거의 검사하지 않습니다. 파일 일부를 파싱하지 못하면 경고만 내고 통과합니다.
- 줄 표시는 한 단계에 오류 10개·경고 10개까지만 보입니다. 나머지는 job 로그에서 봅니다.
- 체크가 실패해도 merge는 막지 않습니다. 막으려면 저장소의 필수 체크로 지정합니다.

## Renovate 공용 설정

`renovate/default.json`을 상속하면 같은 갱신 정책을 씁니다.

- 매주 월요일 06~11시(KST)에만 새 PR을 만듭니다. Mend 앱은 무료 사용자 기준 4시간마다 돌아서 이보다 좁히면 한 주를 건너뛸 수 있습니다. 보안 수정 PR은 시간과 상관없이 옵니다.
- minor·patch 업데이트는 PR 하나로 묶습니다.
- 새 버전은 7일이 지난 뒤 받고, Action은 SHA로·이미지는 digest로 고정하는 PR을 만듭니다.

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>philipseo/actions//renovate/default"]
}
```
