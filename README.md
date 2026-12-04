# philipseo/actions

개인 저장소에서 재사용하는 GitHub Actions workflow와 Renovate 설정을 모아둔 곳입니다.

## 목록

| 이름                                   | 하는 일                                         | 문서                                                                 |
| -------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------- |
| `.github/workflows/security.yml`       | PR마다 zizmor·gitleaks·OSV-Scanner·Semgrep 검사 | [docs/workflows/security.md](docs/workflows/security.md)             |
| `.github/workflows/security-daily.yml` | 매일 기본 브랜치의 OSV-Scanner·gitleaks 검사    | [docs/workflows/security-daily.md](docs/workflows/security-daily.md) |
| `renovate/default.json`                | 개인 저장소 공용 Renovate 정책                  | [docs/renovate.md](docs/renovate.md)                                 |
