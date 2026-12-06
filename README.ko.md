# philipseo/actions

[English](README.md) | [한국어](README.ko.md)

개인 저장소에서 다시 쓰는 GitHub Actions workflow와 Renovate 설정 모음입니다. 약 15줄짜리 호출 workflow로 보안 검사를 붙이고, Renovate 공용 설정을 상속해 의존성 갱신 정책을 함께 씁니다.

## 배경

작은 개인 저장소는 보안 검사나 일관된 갱신 정책을 따로 갖추기 어렵습니다. 이 저장소가 둘을 한곳에 둡니다.

- **재사용 workflow**: 다른 저장소가 `uses:`로 부릅니다. YAML만 있고, 공식 action과 컨테이너 이미지를 커밋 SHA나 이미지 digest로 고정해 부릅니다.
- **Renovate 공용 설정**: 다른 저장소가 상속합니다. 모든 저장소가 같은 일정, 같은 대기 기간으로 의존성을 갱신합니다.

## 들어 있는 것

| 이름                                                     | 하는 일                                                                                                                                                                                                                                                                                                                                                                                  | 문서                                                                                                     |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `.github/workflows/reusable-security-scan.yml`           | PR마다 [zizmor](https://docs.zizmor.sh) 1.33.1, [gitleaks](https://github.com/gitleaks/gitleaks) 8.30.1, [OSV-Scanner](https://google.github.io/osv-scanner/) 2.7.1, [Semgrep](https://semgrep.dev) 1.187.0으로 검사합니다. gitleaks·OSV-Scanner·Semgrep은 PR이 새로 들여온 발견에만 실패합니다. zizmor는 workflow 전체를 보고, OSV-Scanner가 잠금 파일을 찾거나 읽지 못해도 실패합니다. | [docs/workflows/reusable-security-scan.ko.md](docs/workflows/reusable-security-scan.ko.md)               |
| `.github/workflows/reusable-security-scan-scheduled.yml` | 정한 주기로 기본 브랜치를 OSV-Scanner와 gitleaks로 검사해, 새로 공개된 취약점과 비밀값을 잡습니다.                                                                                                                                                                                                                                                                                       | [docs/workflows/reusable-security-scan-scheduled.md](docs/workflows/reusable-security-scan-scheduled.md) |
| `renovate/default.json`                                  | Renovate 공용 설정: 매주 월요일 오전(Asia/Seoul), 배포 뒤 7일 대기, action은 SHA·이미지는 digest로 고정합니다.                                                                                                                                                                                                                                                                           | [docs/renovate.ko.md](docs/renovate.ko.md)                                                               |

## 쓰는 법

저장소에 PR 보안 검사를 붙입니다(`.github/workflows/security.yml`).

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
    uses: philipseo/actions/.github/workflows/reusable-security-scan.yml@<태그의 커밋 SHA> # v0.3.0
```

커밋 SHA는 `gh api repos/philipseo/actions/commits/v0.3.0 -q .sha`로 확인합니다. 태그만 쓰면 zizmor가 고정되지 않은 참조로 잡습니다.

`renovate.json`에서 Renovate 공용 설정을 상속합니다.

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>philipseo/actions//renovate/default"]
}
```

공용 설정을 쓰면 새 릴리스가 나올 때 Renovate가 SHA를 갱신하는 PR을 엽니다.

## 실행 시간

이 저장소의 PR #97~#101에서 보안 검사 job은 각각 5~26초에 끝났고, job들은 동시에 돕니다. 비공개 저장소에서는 GitHub가 job마다 분 단위로 올려 계산하므로 PR 검사 한 번에 약 5분이 듭니다([요금](https://docs.github.com/en/billing/reference/actions-minute-multipliers)).

## 도움

[github.com/philipseo/actions/issues](https://github.com/philipseo/actions/issues)에 이슈를 남겨 주세요.

## 관리자

[@philipseo](https://github.com/philipseo)

## 라이선스

[MIT](LICENSE) © Philip Seo
