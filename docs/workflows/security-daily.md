# 매일 보안 점검 (`security-daily.yml`)

기본 브랜치를 매일 검사합니다. PR 검사([security.yml](security.md))의 OSV-Scanner·gitleaks는 PR이 새로 들여온 것만 보므로, 코드가 그대로인데 새로 알려진 취약점이나 새 탐지 규칙에 걸리는 비밀값은 여기서 잡습니다. 문제가 있으면 실행이 실패하고, GitHub가 실패 알림을 보냅니다.

| 단계        | 도구                                                 | 실패하는 경우                                                           |
| ----------- | ---------------------------------------------------- | ----------------------------------------------------------------------- |
| OSV-Scanner | [OSV-Scanner](https://google.github.io/osv-scanner/) | 잠금 파일에 알려진 취약 의존성이 하나라도 있거나, 잠금 파일을 읽지 못함 |
| gitleaks    | [gitleaks](https://github.com/gitleaks/gitleaks)     | 현재 파일에 비밀값이 있음                                               |

zizmor는 버전이 고정되어 있어 새 버전이 들어오는 공용 workflow 갱신 PR에서 검사되고, Semgrep은 PR에서 바뀐 파일만 봅니다.

## 쓰는 법

저장소에 `.github/workflows/security-daily.yml`을 둡니다.

```yaml
name: Security Daily

on:
  schedule:
    - cron: '17 8 * * *'
      timezone: 'Asia/Seoul'
  workflow_dispatch:

permissions: {}

jobs:
  security-daily:
    permissions:
      contents: read
    uses: philipseo/actions/.github/workflows/security-daily.yml@<태그의 커밋 SHA> # v0.3.0
```

- 정각에는 실행이 늦어지거나 빠질 수 있어 17분에 돌립니다([schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)).
- `workflow_dispatch`를 두면 Actions 탭에서 바로 실행해 볼 수 있습니다.

## 알림

- 정기 실행의 실패 알림은 그 workflow 파일의 cron을 마지막으로 고친 사람에게 갑니다. 꺼진 정기 실행을 다시 켜면 켠 사람에게 갑니다. 받는 방법(메일·GitHub 안)은 계정의 알림 설정을 따릅니다([notifications](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs)).
- 고치기 전까지는 매일 실패 알림이 옵니다.

## 한계

- 공개 저장소는 60일 동안 활동이 없으면 정기 실행이 자동으로 꺼집니다.
- 잠금 파일이 없는 저장소는 OSV-Scanner 단계가 실패합니다.
- `gitleaks`는 현재 파일만 봅니다. 커밋 기록에서 이미 지운 비밀값은 검사하지 않습니다.
