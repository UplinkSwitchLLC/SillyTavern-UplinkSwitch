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
Nothing outside the connection: it registers a Custom (OpenAI-compatible) provider and never stores or reads your key itself.

## Tested
The provider definition is validated and registered by SillyTavern's own `custom-providers.js` (staging branch, December 2026) in a Node load test, and the endpoint answers chat, streaming and tool calls.

## Support
https://uplinkswitch.ai/contact · Setup guide: https://uplinkswitch.ai/guides/sillytavern

## License
AGPL-3.0 (fork of SillyTavern/Extension-ProviderExample).
