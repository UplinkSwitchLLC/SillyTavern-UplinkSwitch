# SillyTavern provider extension example

A working example of a **Custom provider** extension for SillyTavern, made to be forked. It adds one provider to the Chat Completion source list and shows every part a provider extension can have.

Requires SillyTavern 1.20.0 or newer. Until that release is out, use the `staging` branch.

## Why this exists

SillyTavern does not add routers, resellers, gateways and other OpenAI-compatible services as built-in sources. They connect through **Custom (OpenAI-compatible)**. A provider extension makes that comfortable: your service appears by name in the source list, with its endpoint, model list, key handling and request fixes already in place, so your users only pick it, enter a key and connect.

This repository is the starting point for such an extension. Read more:

- [Integrating an External Provider](https://docs.sillytavern.app/for-contributors/provider-integrations/): which route fits which kind of service.
- [Writing Extensions](https://docs.sillytavern.app/for-contributors/writing-extensions/): how SillyTavern extensions work in general.

The example uses OpenAI because it is the reference implementation of the API. It is an example, not a recommendation, and SillyTavern already has a built-in OpenAI source.

## What the example does

After installing it, **API Connections > Chat Completion Source** has a **Custom Providers** group with "OpenAI (example extension)". Picking it shows a provider card, an API key section and a model dropdown. The example also:

- fixes a request the service would reject (OpenAI's current models do not accept `max_tokens`);
- hides two settings while the provider is selected;
- adds one input of its own, "Service tier", and sends its value with each request.

The extension never connects on its own and never stores or reads a key. If it is removed later, the saved connection settings (endpoint, model, key choice and the fields of block 2) stay usable; the extension's own inputs and its per-request adjustments (blocks 5 and 6) need the extension to be enabled.

## Make it your own

1. Fork this repository and rename it.
2. For development, clone your fork into SillyTavern's `public/scripts/extensions/third-party/` folder. The JSDoc types in `index.js` resolve from there, so your editor completes field names and flags mistakes.
3. In `manifest.json`, set `display_name`, `author` and `homePage`.
4. In `index.js`, edit the blocks marked `CUSTOMIZE`. Every setting has a comment next to it. Blocks 1 to 3 are enough for most services.
5. Replace this README: delete everything above the separator line below, and fill in the template underneath it.

| Block | What it holds |
| --- | --- |
| 1. Identity | `PROVIDER_ID` (a short id that must stay stable: lowercase letters, digits and dashes) and `PROVIDER_LABEL` (the name in the source list). |
| 2. Connection | `custom_url` (the API root, required). Optional: model, extra headers, body fields the server always removes or adds, prompt post-processing. |
| 3. Models, key and links | How models are found (`discover` or `manual`) and optional suggestions; whether a key is required, optional or not used, and whether it is sent as a bearer token or in a header you name; documentation and support links and a one-line hint. |
| 4. Settings shown | Which SillyTavern settings are shown or hidden while your provider is selected. |
| 5. Adjust each request | A function that runs before every request while your provider is selected: rename a parameter, drop one, add your own. |
| 6. Your own settings | Inputs of your own, shown in the provider card and passed to block 5. |

Unknown fields are rejected, and the error in the browser console names the object and the field.

### When the service rejects a request

This is the usual first problem: the service does not accept a parameter SillyTavern sends, or wants it under another name. The example shows the fix for `max_tokens`:

- Block 2 lists `max_tokens` in `custom_exclude_body`, so the server never sends it.
- Block 5 sends the user's response length as `max_completion_tokens` instead.

If a fixed value is enough, skip block 5 and put it in `custom_include_body`, for example `max_completion_tokens: 4096`.

### Limits of the provider API, version 1

- Authentication is a bearer key, a key in a header you name (for example `x-api-key`), or none. Other schemes, such as signed requests or a key in the URL, cannot be described.
- Keys cannot be put into the extra headers; they always come from the user's key picker.
- Requests another extension sends through a Connection Profile do not pass block 5. They only get what block 2 declares.
- Hiding a setting does not stop its value from being sent. Also list the field in `custom_exclude_body`.

One extension can register several providers by calling `register` once per provider.

## License

AGPL-3.0, like SillyTavern. A fork keeps that license.

------

# Your Provider for SillyTavern

Adds **Your Provider** to SillyTavern's Chat Completion sources.

<!-- One or two sentences: what your service is and who it is for. -->

## Requirements

- SillyTavern 1.20.0 or newer.
- A Your Provider account and API key: <https://example.com/keys>

## Install

1. In SillyTavern, open **Extensions > Install extension**.
2. Paste this repository's URL and confirm.

## Connect

1. Open **API Connections** and set **API** to **Chat Completion**.
2. Under **Chat Completion Source**, pick **Your Provider** in the **Custom Providers** group.
3. Enter your API key, or pick one you saved before.
4. Click **Connect**, then choose a model.

## Settings

<!-- List the inputs your extension adds and what they do. Remove this section if it adds none. -->

| Setting | What it does |
| --- | --- |
| Example setting | What changes when the user picks each option. |

## Good to know

<!-- Anything your users would otherwise ask about. Examples: -->

- Which SillyTavern settings do not apply to this provider.
- Rate limits, regions, or models that behave differently.

## Support

- Documentation: <https://example.com/docs>
- Help with this extension: <https://example.com/support>
- Problems with SillyTavern itself belong in the [SillyTavern issue tracker](https://github.com/SillyTavern/SillyTavern/issues).

## License

AGPL-3.0. <!-- This extension is based on the SillyTavern provider extension example, which is AGPL-3.0. -->
