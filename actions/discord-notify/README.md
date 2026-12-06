# Discord notify (`actions/discord-notify`)

[English](README.md) | [한국어](README.ko.md)

Composite action that posts a message to a Discord channel through a webhook. When `webhook-url` is empty it does nothing, so a workflow can make Discord optional.

| Input         | Required | Description                                                                                                                                                                                                                                    |
| ------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `webhook-url` | No       | Discord webhook URL. Pass it from a secret.                                                                                                                                                                                                    |
| `content`     | Yes      | Message text. Text longer than 2,000 characters (the Discord limit) is cut. It is passed through an environment variable, so keep it under 128 KiB (the Linux limit for one variable); trim long text such as release notes before passing it. |

Mentions in the message, such as `@everyone`, do not notify anyone.

## Usage

Create a webhook in the Discord channel settings (Integrations → Webhooks), and save its URL as a repository secret, for example `DISCORD_WEBHOOK_URL`.

```yaml
steps:
  - uses: philipseo/actions/actions/discord-notify@<commit SHA> # <tag>
    with:
      webhook-url: ${{ secrets.DISCORD_WEBHOOK_URL }}
      content: 'Deployed ${{ github.sha }}'
```

Get `<commit SHA>` and `<tag>` the same way as in the [security scan docs](../../docs/workflows/reusable-security-scan.md#usage). Inside this repository, use `$/actions/discord-notify` ([self-repository reference](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)).
