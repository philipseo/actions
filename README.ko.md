# philipseo/actions

[English](README.md) | [한국어](README.ko.md)

개인 저장소에서 다시 쓰는 GitHub Actions workflow와 Renovate 설정 모음입니다. 약 15줄짜리 호출 workflow로 보안 검사를 붙이고, Renovate 공용 설정을 상속해 의존성 갱신 정책을 함께 씁니다.

## 배경

작은 개인 저장소는 보안 검사나 일관된 갱신 정책을 따로 갖추기 어렵습니다. 이 저장소가 둘을 한곳에 둡니다.

- **재사용 workflow**: 다른 저장소가 `uses:`로 부릅니다. YAML만 있고, 공식 action과 컨테이너 이미지를 커밋 SHA나 이미지 digest로 고정해 부릅니다.
- **Renovate 공용 설정**: 다른 저장소가 상속합니다. 모든 저장소가 같은 일정, 같은 대기 기간으로 의존성을 갱신합니다.

## 들어 있는 것

| 이름                                                     | 하는 일                                                                                                                                                                                                                                                                                                                                                                              | 문서                                                                                                           |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/reusable-security-scan.yml`           | PR마다 [zizmor](https://docs.zizmor.sh), [gitleaks](https://github.com/gitleaks/gitleaks), [OSV-Scanner](https://google.github.io/osv-scanner/), [Semgrep](https://semgrep.dev)으로 검사합니다. gitleaks·OSV-Scanner·Semgrep은 PR이 새로 들여온 발견에만 실패합니다. zizmor는 저장소 전체를 보고, 잠금 파일이나 SBOM처럼 OSV-Scanner가 읽을 수 있는 의존성 파일이 없어도 실패합니다. | [docs/workflows/reusable-security-scan.ko.md](docs/workflows/reusable-security-scan.ko.md)                     |
| `.github/workflows/reusable-security-scan-scheduled.yml` | 정한 주기로 기본 브랜치를 OSV-Scanner와 gitleaks로 검사해, 새로 공개된 취약점과 비밀값을 잡습니다.                                                                                                                                                                                                                                                                                   | [docs/workflows/reusable-security-scan-scheduled.ko.md](docs/workflows/reusable-security-scan-scheduled.ko.md) |
| `actions/discord-notify`                                 | Discord webhook으로 채널에 메시지를 보냅니다. 정기 검사가 발견 사항을 알릴 때 씁니다.                                                                                                                                                                                                                                                                                                | [actions/discord-notify/README.ko.md](actions/discord-notify/README.ko.md)                                     |
| `renovate/default.json`                                  | Renovate 공용 설정: 갱신 일정, 배포 뒤 대기 기간, SHA·digest 고정 정책입니다.                                                                                                                                                                                                                                                                                                        | [docs/renovate.ko.md](docs/renovate.ko.md)                                                                     |

## 쓰는 법

저장소에 PR 보안 검사를 붙입니다(`.github/workflows/security.yml`).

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

태그만 쓰면 zizmor가 고정되지 않은 참조로 잡습니다.

`renovate.json`에서 Renovate 공용 설정을 상속합니다.

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>philipseo/actions//renovate/default"]
}
```

공용 설정을 쓰면 새 릴리스가 나올 때 Renovate가 SHA를 갱신하는 PR을 엽니다.

## 도움

[github.com/philipseo/actions/issues](https://github.com/philipseo/actions/issues)에 이슈를 남겨 주세요.

## 관리자

[@philipseo](https://github.com/philipseo)

## 라이선스

[MIT](LICENSE) © Philip Seo
