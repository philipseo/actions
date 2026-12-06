# Discord 알림 (`actions/discord-notify`)

[English](README.md) | [한국어](README.ko.md)

Discord webhook으로 채널에 메시지를 보내는 composite action입니다. `webhook-url`이 비어 있으면 아무것도 하지 않으므로, workflow에서 Discord 알림을 선택 사항으로 둘 수 있습니다.

| 입력          | 필수   | 설명                                                                                                                                                                        |
| ------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `webhook-url` | 아니요 | Discord webhook URL. secret으로 넘깁니다.                                                                                                                                   |
| `content`     | 예     | 메시지 본문. 2,000자(Discord 한도)를 넘으면 자릅니다. 환경 변수로 넘기므로 128 KiB(Linux의 변수 하나 한도) 미만이어야 합니다. 릴리스 노트처럼 긴 글은 넘기기 전에 줄입니다. |

본문의 `@everyone` 같은 멘션은 알림을 울리지 않습니다.

## 쓰는 법

Discord 채널 설정(연동 → 웹후크)에서 webhook을 만들고, URL을 저장소 secret(예: `DISCORD_WEBHOOK_URL`)에 넣습니다.

```yaml
steps:
  - uses: philipseo/actions/actions/discord-notify@<커밋 SHA> # <태그>
    with:
      webhook-url: ${{ secrets.DISCORD_WEBHOOK_URL }}
      content: 'Deployed ${{ github.sha }}'
```

`<커밋 SHA>`와 `<태그>`를 얻는 방법은 [보안 검사 문서](../../docs/workflows/reusable-security-scan.ko.md#쓰는-법)와 같습니다. 이 저장소 안에서는 `$/actions/discord-notify`로 부릅니다([self-repository 참조](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)).
