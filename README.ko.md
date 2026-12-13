# philipseo/actions

[English](README.md) | [한국어](README.ko.md)

개인 저장소에서 다시 쓰는 GitHub Actions workflow, action, Renovate 공용 설정 모음입니다. 쓰는 법은 각 문서에 있습니다.

## Workflow

| Workflow                               | 하는 일                                                                                             | 문서                                                          |
| -------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `reusable-security-scan.yml`           | PR을 zizmor, gitleaks, OSV-Scanner, Semgrep으로 검사합니다.                                         | [문서](docs/workflows/reusable-security-scan.ko.md)           |
| `reusable-security-scan-scheduled.yml` | 정한 주기로 기본 브랜치에서 새 취약점과 비밀값을 찾아 이슈로 알리고, 설정하면 Discord로도 알립니다. | [문서](docs/workflows/reusable-security-scan-scheduled.ko.md) |
| `reusable-rust-npm-package.yml`        | Rust 명령줄 도구를 다섯 환경용으로 빌드해 npm 패키지 하나로 묶고, 환경마다 설치해 시험합니다.       | [문서](docs/workflows/reusable-rust-npm-package.ko.md)        |

## Action

| Action                   | 하는 일                                                                          | 문서                                        |
| ------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------- |
| `actions/discord-notify` | 봇으로 Discord 채널에 메시지를 보냅니다.                                         | [문서](actions/discord-notify/README.ko.md) |
| `actions/npm-publish`    | npm tarball을 버전마다 한 번만 게시하고, 같은 커밋이 이미 게시했으면 건너뜁니다. | [문서](actions/npm-publish/README.ko.md)    |

## 그 외

| 이름                    | 하는 일                                                                                                     | 문서                        |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------- |
| `renovate/default.json` | Renovate 공용 설정: 갱신 일정, 배포 뒤 대기 기간, SHA·digest 고정, 공용 Lefthook 설정 태그 갱신 정책입니다. | [문서](docs/renovate.ko.md) |

## 도움

[github.com/philipseo/actions/issues](https://github.com/philipseo/actions/issues)에 이슈를 남겨 주세요.

## 관리자

[@philipseo](https://github.com/philipseo)

## 라이선스

[MIT](LICENSE) © Philip Seo
