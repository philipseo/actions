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
      actions: read
      contents: read
      issues: write
    uses: philipseo/actions/.github/workflows/reusable-security-scan-scheduled.yml@<커밋 SHA> # <태그>
    with:
      language: en
      discord-channel-id: ${{ vars.DISCORD_CHANNEL_ID }}
    secrets:
      DISCORD_BOT_TOKEN: ${{ secrets.DISCORD_BOT_TOKEN }}
```

- `<커밋 SHA>`와 `<태그>`를 얻는 방법은 [PR 검사 문서](reusable-security-scan.ko.md#쓰는-법)와 같습니다.
- `cron`과 `timezone`은 원하는 시간에 맞춰 바꿔 씁니다. 매시 정각은 GitHub Actions 부하가 몰려 실행이 늦어지거나 빠질 수 있으니 피합니다([schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)).
- `workflow_dispatch`를 두면 Actions 탭에서 바로 실행해 볼 수 있습니다.
- `language`는 `en`(기본)이나 `ko`입니다. 이슈와 Discord 메시지의 언어를 정합니다.
- Discord는 선택입니다. 쓰지 않으면 `discord-channel-id`와 `secrets` 블록을 지웁니다. 설정 방법은 [Discord 알림](../../actions/discord-notify/README.ko.md#discord-봇-만들기)을 봅니다.

## 결과

- 발견 사항은 호출 workflow마다 `security-scan` 라벨이 붙은 열린 이슈 하나에 정리합니다. 의존성은 심각도·패키지·버전·취약점 ID를, 비밀값은 규칙·파일·줄을 적습니다(비밀값 자체는 가립니다). 심각도는 CVSS v3 구간을 따릅니다: Critical 9.0 이상, High 7.0~8.9, Medium 4.0~6.9, Low 0.1~3.9, 점수가 없으면 Unknown([CVSS v3.1](https://www.first.org/cvss/v3.1/specification-document#Qualitative-Severity-Rating-Scale)).
- 발견 사항이 남아 있는 동안은 실행마다 같은 이슈를 고칩니다. 발견 사항이 없는 실행이 그 이슈를 닫고, 다음에 다시 발견되면 새 이슈를 엽니다. 본문에 숨긴 표시로 자기 이슈를 찾으므로 같은 라벨의 다른 이슈는 건드리지 않습니다. 같은 호출 workflow의 보고 job은 한 번에 하나씩 돌고, 같은 호출 workflow의 더 최근 실행이 있으면 보고를 건너뜁니다(이 확인에 `actions: read`가 필요합니다). 그 최근 실행이 실패하면 보고는 다음 실행 때 반영됩니다. 이슈는 기본 브랜치 실행만 고치고, 다른 브랜치에서 수동으로 돌리면 검사만 하고 보고하지 않습니다.
- Discord를 설정하면 발견 사항이 있는 실행마다 비밀값(규칙과 위치, 5건까지), 취약 패키지와 심각도별 건수(5개까지), 이슈 링크를 보냅니다.
- 검사 도구가 오류로 끝나면(예: 읽을 수 있는 의존성 파일이 없음, 네트워크 오류) 실행만 실패하고 이슈는 건드리지 않습니다.

## 알림

- 정기 실행의 실패 알림은 그 workflow 파일의 cron을 마지막으로 고친 사람에게 갑니다. 꺼진 정기 실행을 다시 켜면 켠 사람에게 갑니다. 받는 방법(메일·GitHub 안)은 계정의 알림 설정을 따릅니다([notifications](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs)).
- 고치기 전까지는 실행할 때마다 실패 알림이 옵니다.

## 한계

- 공개 저장소는 60일 동안 활동이 없으면 정기 실행이 자동으로 꺼집니다.
- 잠금 파일이나 SBOM처럼 OSV-Scanner가 읽을 수 있는 의존성 파일이 하나도 없는 저장소는 `osv-scanner`가 실패합니다.
- 각 job은 10분이 넘으면 취소됩니다.
- 표가 이슈 길이 한도를 넘으면 나머지는 빼고 몇 건을 뺐는지 적습니다. 전체 결과는 실행 기록의 artifact `security-scan-osv`·`security-scan-gitleaks`(30일 보관)에 있습니다.
- 공개 저장소에서는 비밀값이 나온 위치를 포함한 이슈를 누구나 볼 수 있습니다. 공개 실행 로그에도 같은 내용이 나옵니다.
- `gitleaks`는 현재 파일만 봅니다. 지금 파일에서는 지웠지만 이전 커밋에 남아 있는 비밀값은 검사하지 않습니다.
