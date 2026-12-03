# philipseo/actions

javascript 환경에서 재사용 가능한 github action과 workflow를 모아둔 곳 입니다.

## Renovate 공용 설정

`renovate/default.json`을 상속하면 같은 갱신 정책(7일 대기, Action SHA·이미지 digest 고정 PR 생성)을 씁니다.

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>philipseo/actions//renovate/default"]
}
```
