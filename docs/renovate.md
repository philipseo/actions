# Renovate 공용 설정

[한국어](renovate.md) | [English](renovate.en.md)

`renovate/default.json`은 개인 저장소들이 상속해 쓰는 Renovate 정책입니다. Renovate는 Mend 호스팅 앱으로 돕니다.

## 쓰는 법

저장소의 `renovate.json`에서 상속합니다.

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>philipseo/actions//renovate/default"]
}
```

## 정책

| 설정                                                  | 값                                                                                                           | 이유                                                                                                                                                                                                                                                       |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `schedule`                                            | `* 6-10 * * 1` (월요일 06:00~10:59, `timezone: Asia/Seoul`)                                                  | 새 PR을 한 주에 한 번 몰아서 받습니다. 무료(Community) 사용자는 Mend 대기열이 4시간마다 갱신되므로, 시간 폭을 4시간보다 넓혀 그 주의 실행 기회를 놓치지 않게 합니다([noise-reduction](https://docs.renovatebot.com/noise-reduction/#scheduling-renovate)). |
| `minimumReleaseAge`                                   | 7일                                                                                                          | 배포 직후 회수되는 버전을 받지 않습니다. pnpm `minimumReleaseAge`와 같은 값입니다.                                                                                                                                                                         |
| `helpers:pinGitHubActionDigests`, `docker:pinDigests` | Action은 SHA, 이미지는 digest로 고정하는 PR 생성                                                             | 태그가 바뀌어도 실행되는 코드가 바뀌지 않게 합니다.                                                                                                                                                                                                        |
| `customManagers`(regex)                               | `lefthook.yml`의 `ref: '@philipseo/lefthook-config@<판>'`을 `philipseo/toolkit`의 최신 태그로 올리는 PR 생성 | Renovate에는 Lefthook용 기능이 없어서, 저장소가 git 태그로 고정해 받는 공용 훅 설정은 갱신 PR이 오지 않습니다.                                                                                                                                             |

## 일정의 예외

- **이미 열린 PR**: 일정 밖에서도 갱신됩니다(`updateNotScheduled` 기본값 `true`). 다만 `rebaseWhen` 기본값 `auto`는 충돌이 났을 때만 rebase하므로 main이 바뀔 때마다 다시 돌지는 않습니다. automerge를 켜거나 저장소가 PR에 최신 base 반영을 요구하면 main이 바뀔 때마다 rebase합니다. 단, GitHub에서 base 브랜치에 merge queue가 있으면 충돌 때만 rebase합니다([rebaseWhen](https://docs.renovatebot.com/configuration-options/#rebasewhen)).
- **감지된 취약점 수정 PR**: Dependabot 알림으로 Renovate가 인식한 취약점 수정 PR은 일정과 7일 대기에서 빠집니다. 저장소에 Dependabot 알림이 켜져 있어야 합니다([vulnerabilityAlerts](https://docs.renovatebot.com/configuration-options/#vulnerabilityalerts)).
