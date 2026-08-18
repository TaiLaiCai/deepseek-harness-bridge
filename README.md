# DeepSeek Harness Bridge

Open a self-hosted [DeepSeek Harness](https://github.com/deepseek-ai/dsh) instance inside Obsidian, as an embedded view with a ribbon icon, a command, and an `obsidian://dsh` protocol handler.

Works on desktop and mobile.

## Features

- **Embedded view**: the Harness web UI renders in an iframe inside Obsidian (new tab).
- **Ribbon icon + command**: one click (or the `Open DeepSeek Harness` command) opens the view.
- **Protocol handler**: `obsidian://dsh` activates the view from anywhere.
- **Automatic endpoint fallback**: tries the loopback address first, then your configured remote endpoint — handy when the same vault is used on a machine that runs the Harness and on remote devices.
- **Test connection**: verify the configured endpoint responds, right from the settings tab.

## Installation

### Community plugin library

Search for **DeepSeek Harness Bridge** in Obsidian → Settings → Community plugins → Browse.

### Manual / development install

1. Download the latest release from GitHub.
2. Copy the `deepseek-harness-bridge` folder into your vault's `.obsidian/plugins/` directory.
3. Restart Obsidian, then enable **DeepSeek Harness Bridge** under Settings → Community plugins.

## Configuration

| Setting | Description |
|---|---|
| **Harness endpoint** | Where your Harness instance runs. Default: `http://127.0.0.1:3080` (loopback). For remote devices, use a private HTTPS address (e.g. a Tailscale Serve URL such as `https://<host>.<tailnet>.ts.net`). |
| **Test connection** | Sends a GET request to the configured endpoint and reports reachability. |

The plugin probes the loopback endpoint first and falls back to the configured endpoint, so the same vault works both on the host machine and on remote devices without switching settings.

## Security notes

- The plugin never uploads vault data anywhere: it only loads the Harness web UI you point it at, inside an iframe.
- Only use HTTPS (or loopback) endpoints; avoid public/untrusted HTTP addresses.
- The Harness instance is self-hosted and controlled by you — keep it bound to loopback or behind an authenticated private network (for example Tailscale Serve) rather than exposing it to the public internet.

## Development

This plugin is intentionally dependency-free: `main.js` uses only the Obsidian API. No build step is required — edit `main.js` and reload.

## License

MIT — see [LICENSE](LICENSE).
# test
