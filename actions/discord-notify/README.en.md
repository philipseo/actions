# Discord notify (`actions/discord-notify`)

[한국어](README.md) | [English](README.en.md)

Composite action that posts a message to a Discord channel as a bot. When `bot-token` or `channel-id` is empty it does nothing, so a workflow can make Discord optional. One bot can post to many channels, so every repository can share the same token and use its own channel.

| Input        | Required | Description                                                                                                                                                                                                                                                          |
| ------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bot-token`  | No       | Discord bot token. Pass it from a secret.                                                                                                                                                                                                                            |
| `channel-id` | No       | ID of the channel to post to.                                                                                                                                                                                                                                        |
| `content`    | Yes      | Message text in Discord markdown. Text longer than 2,000 characters (the Discord limit) is cut. It is passed through an environment variable, so keep it well under 128 KiB in UTF-8 (the Linux limit for one variable); trim long text such as release notes first. |

Mentions in the message, such as `@everyone`, do not notify anyone, and link previews are turned off.

## Usage

```yaml
steps:
  - uses: philipseo/actions/actions/discord-notify@<commit SHA> # <tag>
    with:
      bot-token: ${{ secrets.DISCORD_BOT_TOKEN }}
      channel-id: ${{ vars.DISCORD_CHANNEL_ID }}
      content: 'Deployed [${{ github.sha }}](<${{ github.server_url }}/${{ github.repository }}/commit/${{ github.sha }}>)'
```

Get `<commit SHA>` and `<tag>` the same way as in the [security scan docs](../../docs/workflows/reusable-security-scan.en.md#usage). Inside this repository, use `$/actions/discord-notify` ([self-repository reference](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)).

## Set up a Discord bot

Do this once.

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and select **New Application**.
2. On the **Bot** page, select **Reset Token** and copy the token. It is shown only once.
3. On the **OAuth2** page, open **URL Generator**. Check `bot` under Scopes, and `View Channels` and `Send Messages` under Bot Permissions. Open the generated URL and add the bot to your server.
4. For a private channel, add the bot to the channel in the channel's permission settings.

For each repository:

1. In Discord, turn on **User Settings → Advanced → Developer Mode**, right-click the channel and select **Copy Channel ID**.
2. In the repository, open **Settings → Secrets and variables → Actions**. Add the token as the secret `DISCORD_BOT_TOKEN`, and the channel ID as the variable `DISCORD_CHANNEL_ID` (Variables tab).

With the GitHub CLI, copy the token to the clipboard and run this for each repository:

```sh
pbpaste | gh secret set DISCORD_BOT_TOKEN -R <owner>/<repo>
gh variable set DISCORD_CHANNEL_ID -R <owner>/<repo> --body <channel ID>
```

Personal accounts have no account-wide Actions secrets, and on GitHub Free, organization secrets are not available to private repositories ([docs](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)), so each repository needs its own copy.
