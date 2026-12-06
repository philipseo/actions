# Discord 알림 (`actions/discord-notify`)

[English](README.md) | [한국어](README.ko.md)

봇으로 Discord 채널에 메시지를 보내는 composite action입니다. `bot-token`이나 `channel-id`가 비어 있으면 아무것도 하지 않으므로, workflow에서 Discord를 선택 사항으로 둘 수 있습니다. 봇 하나가 여러 채널에 보낼 수 있어서, 모든 저장소가 같은 토큰을 쓰고 채널만 저장소마다 다르게 둡니다.

| 입력         | 필수   | 설명                                                                                                                                                                                          |
| ------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bot-token`  | 아니요 | Discord 봇 토큰. secret으로 넘깁니다.                                                                                                                                                         |
| `channel-id` | 아니요 | 메시지를 보낼 채널 ID.                                                                                                                                                                        |
| `content`    | 예     | Discord 마크다운 본문. 2,000자(Discord 한도)를 넘으면 자릅니다. 환경 변수로 넘기므로 UTF-8로 128 KiB(Linux의 변수 하나 한도)보다 넉넉히 작아야 합니다. 릴리스 노트처럼 긴 글은 먼저 줄입니다. |

본문의 `@everyone` 같은 멘션은 알림을 울리지 않고, 링크 미리보기는 끕니다.

## 쓰는 법

```yaml
steps:
  - uses: philipseo/actions/actions/discord-notify@<커밋 SHA> # <태그>
    with:
      bot-token: ${{ secrets.DISCORD_BOT_TOKEN }}
      channel-id: ${{ vars.DISCORD_CHANNEL_ID }}
      content: 'Deployed [${{ github.sha }}](<${{ github.server_url }}/${{ github.repository }}/commit/${{ github.sha }}>)'
```

`<커밋 SHA>`와 `<태그>`를 얻는 방법은 [보안 검사 문서](../../docs/workflows/reusable-security-scan.ko.md#쓰는-법)와 같습니다. 이 저장소 안에서는 `$/actions/discord-notify`로 부릅니다([self-repository 참조](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)).

## Discord 봇 만들기

한 번만 합니다.

1. [Discord Developer Portal](https://discord.com/developers/applications)에서 **New Application**을 누릅니다.
2. **Bot** 화면에서 **Reset Token**을 누르고 토큰을 복사합니다. 토큰은 이때 한 번만 보입니다.
3. **OAuth2** 화면의 **URL Generator**에서 Scopes는 `bot`, Bot Permissions는 `View Channels`와 `Send Messages`를 고릅니다. 만들어진 URL을 열어 봇을 서버에 추가합니다.
4. 비공개 채널이면 채널 권한 설정에서 봇을 채널에 추가합니다.

저장소마다:

1. Discord에서 **사용자 설정 → 고급 → 개발자 모드**를 켜고, 채널을 오른쪽 클릭해 **채널 ID 복사**를 누릅니다.
2. 저장소 **Settings → Secrets and variables → Actions**에서 토큰은 secret `DISCORD_BOT_TOKEN`, 채널 ID는 변수 `DISCORD_CHANNEL_ID`(Variables 탭)로 넣습니다.

GitHub CLI로는 토큰을 클립보드에 복사해 두고 저장소마다 실행합니다.

```sh
pbpaste | gh secret set DISCORD_BOT_TOKEN -R <owner>/<repo>
gh variable set DISCORD_CHANNEL_ID -R <owner>/<repo> --body <채널 ID>
```

개인 계정에는 계정 전체에 걸리는 Actions secret이 없고, GitHub Free에서는 조직 secret을 비공개 저장소가 읽지 못하므로([문서](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)) 저장소마다 넣어야 합니다.
