# UplinkSwitch for SillyTavern

Adds **UplinkSwitch** to SillyTavern's Chat Completion source list (Custom Providers group): the endpoint, model list and key handling are preset, so you only pick it, paste a key and connect.

Requires SillyTavern 1.20.0 or newer. Until 1.20.0 is released, use SillyTavern's `staging` branch.

## Install
SillyTavern → Extensions → Install extension → `https://github.com/UplinkSwitchLLC/SillyTavern-UplinkSwitch`

## Use
1. API Connections → Chat Completion Source → **UplinkSwitch**.
2. Paste an API key from https://uplinkswitch.ai (Console → API keys) and Connect.
3. Pick a model. The list comes live from `https://api.uplinkswitch.com/v1/models`.

## What it changes
Nothing outside the connection. It registers a Custom (OpenAI-compatible) provider. The extension's code never reads or stores your key: SillyTavern's own key picker keeps it, and SillyTavern sends it only to the endpoint above (`https://api.uplinkswitch.com/v1`).

## Tested
A Node load test registers the provider through SillyTavern's own `custom-providers.js` from the `staging` branch (the same validation SillyTavern runs), checks the endpoint, model list mode and key policy, and unregisters it. The three suggested model IDs are listed by `/v1/models`, and the endpoint answers chat, streaming and tool calls.

## Support
https://uplinkswitch.ai/contact · Setup guide: https://uplinkswitch.ai/guides/sillytavern

## License
AGPL-3.0 (fork of SillyTavern/Extension-ProviderExample).
