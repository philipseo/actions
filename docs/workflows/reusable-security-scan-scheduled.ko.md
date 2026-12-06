# 정기 보안 검사 (`reusable-security-scan-scheduled.yml`)

[English](reusable-security-scan-scheduled.md) | [한국어](reusable-security-scan-scheduled.ko.md)

기본 브랜치를 정해 둔 주기로 검사합니다. 주기는 불러 쓰는 저장소가 정하고, 이 저장소는 매일 돌립니다. PR 검사([reusable-security-scan.yml](reusable-security-scan.ko.md))의 OSV-Scanner·gitleaks는 PR이 새로 들여온 것만 보므로, 코드가 그대로인데 새로 알려진 취약점이나 새 탐지 규칙에 걸리는 비밀값은 여기서 잡습니다. 문제가 있으면 실행이 실패하고, GitHub가 실패 알림을 보냅니다.

| job           | 도구                                                 | 실패하는 경우                                                           |
| ------------- | ---------------------------------------------------- | ----------------------------------------------------------------------- |
| `osv-scanner` | [OSV-Scanner](https://google.github.io/osv-scanner/) | 잠금 파일에 알려진 취약 의존성이 하나라도 있거나, 잠금 파일을 읽지 못함 |
| `gitleaks`    | [gitleaks](https://github.com/gitleaks/gitleaks)     | 현재 파일에 비밀값이 있음                                               |

zizmor는 버전이 고정되어 있어 새 버전이 들어오는 공용 workflow 갱신 PR에서 검사되고, Semgrep은 PR에서 바뀐 파일만 봅니다.

## 쓰는 법

저장소에 `.github/workflows/security-scheduled.yml`을 둡니다.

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
    uses: philipseo/actions/.github/workflows/reusable-security-scan-scheduled.yml@<커밋 SHA> # <태그>
    secrets:
      DISCORD_WEBHOOK_URL: ${{ secrets.DISCORD_WEBHOOK_URL }}
```

- `<커밋 SHA>`와 `<태그>`를 얻는 방법은 [PR 검사 문서](reusable-security-scan.ko.md#쓰는-법)와 같습니다.
- `cron`과 `timezone`은 원하는 시간에 맞춰 바꿔 씁니다. 매시 정각은 GitHub Actions 부하가 몰려 실행이 늦어지거나 빠질 수 있으니 피합니다([schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)).
- `workflow_dispatch`를 두면 Actions 탭에서 바로 실행해 볼 수 있습니다.
- `DISCORD_WEBHOOK_URL`은 선택입니다. Discord를 쓰지 않으면 `secrets` 블록을 지웁니다.

## 알림

- 정기 실행의 실패 알림은 그 workflow 파일의 cron을 마지막으로 고친 사람에게 갑니다. 꺼진 정기 실행을 다시 켜면 켠 사람에게 갑니다. 받는 방법(메일·GitHub 안)은 계정의 알림 설정을 따릅니다([notifications](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs)).
- 고치기 전까지는 실행할 때마다 실패 알림이 옵니다.
- `DISCORD_WEBHOOK_URL`을 넘기면 `notify` job이 Discord에도 보냅니다. 단, `osv-scanner`가 취약 의존성을 찾았거나(exit 1) `gitleaks`가 비밀값을 찾았을 때만입니다. 잠금 파일을 읽지 못하거나 네트워크 오류 같은 도구 오류는 실행만 실패하고 Discord로 보내지 않습니다. 메시지는 [Discord 알림](../../actions/discord-notify/README.ko.md) action으로 보냅니다.

## 한계

- 공개 저장소는 60일 동안 활동이 없으면 정기 실행이 자동으로 꺼집니다.
- 잠금 파일이나 SBOM처럼 OSV-Scanner가 읽을 수 있는 의존성 파일이 하나도 없는 저장소는 `osv-scanner`가 실패합니다.
- 각 job은 10분이 넘으면 취소됩니다.
- `gitleaks`는 현재 파일만 봅니다. 지금 파일에서는 지웠지만 이전 커밋에 남아 있는 비밀값은 검사하지 않습니다.
