/**
 * Example provider extension for SillyTavern.
 *
 * It adds a named provider to the Chat Completion source list, in the "Custom Providers" group.
 * Under the hood it is a Custom (OpenAI-compatible) connection with your defaults filled in.
 * The extension only describes the connection. It never connects on its own and never stores or
 * reads a key: the user picks the provider, chooses a key and clicks Connect.
 *
 * To make your own: fork this repository and edit the blocks marked CUSTOMIZE. Blocks 1 to 3 are enough
 * for most services. Blocks 4 to 6 are for a service that needs the request or the settings adjusted.
 * OpenAI is used here because it is the reference implementation of the API. It is an example, not a recommendation.
 */

/* global SillyTavern */

// Types from SillyTavern, so your editor completes and checks the blocks below.
// They resolve when this folder sits in SillyTavern's public/scripts/extensions/third-party/ folder,
// which is where you develop an extension. They are comments only and change nothing at runtime.
/** @typedef {import('../../../custom-providers.js').CustomProviderDefaults} CustomProviderDefaults */
/** @typedef {import('../../../custom-providers.js').ModelSetup} ModelSetup */
/** @typedef {import('../../../custom-providers.js').AuthPolicy} AuthPolicy */
/** @typedef {import('../../../custom-providers.js').CustomProviderControls} CustomProviderControls */
/** @typedef {import('../../../custom-providers.js').Registration} Registration */

// ===== CUSTOMIZE 1: identity ================================================
// A short id for your provider: lowercase letters, digits and dashes. Do not change it after release,
// saved connections refer to it.
const PROVIDER_ID = 'openai-example';
// The name users see in the source list.
const PROVIDER_LABEL = 'OpenAI (example extension)';

// ===== CUSTOMIZE 2: connection ==============================================
/** @type {CustomProviderDefaults} */
const CONNECTION = {
    // The API root. Without /chat/completions, without a key, without a query string.
    custom_url: 'https://api.openai.com/v1',

    // Everything below is optional. Remove what you do not need.

    // Model that is preselected. Leave empty to let the user choose.
    custom_model: '',
    // Extra request headers as YAML. Not for keys: those always come from the user's key picker.
    custom_include_headers: '',
    // Body fields the server removes from every request, as a YAML list.
    // Use it for anything your service rejects. OpenAI's current models reject 'max_tokens'.
    custom_exclude_body: '- max_tokens',
    // Body fields the server adds to every request, or overwrites, as YAML.
    // Use it for fixed values, e.g. 'max_completion_tokens: 4096'. Empty here, because block 5 below
    // sends the user's own response length instead of a fixed number.
    custom_include_body: '',
    // How the prompt is reshaped before sending: '', 'merge', 'merge_tools', 'semi', 'semi_tools',
    // 'strict', 'strict_tools' or 'single'. Leave empty unless your service rejects the default.
    custom_prompt_post_processing: '',
};

// ===== CUSTOMIZE 3: models, key and links ===================================
/** @type {ModelSetup} */
const MODELS = {
    // 'discover': read the model list from <custom_url>/models after connecting.
    // 'manual': the service has no model list, the user types a model id.
    mode: 'discover',
    // Optional: models offered before the first connection. label is optional.
    suggestions: [
        { id: 'gpt-6.1-sol', label: 'GPT-6.1 Sol' },
        { id: 'gpt-6.1-terra', label: 'GPT-6.1 Terra' },
    ],
};

// How the service authenticates:
//   { mode: 'bearer', required: true }   a key is needed (Authorization: Bearer <key>)
//   { mode: 'bearer', required: false }  a key is optional
//   { mode: 'header', name: 'x-api-key', required: true }
//                                        the key goes into the named header as it is, without "Bearer"
//   { mode: 'none' }                     no key at all, e.g. a local server
/** @type {AuthPolicy} */
const AUTH = { mode: 'bearer', required: true };

// Optional links and a one-line hint shown next to the provider.
const LINKS = {
    documentationUrl: 'https://developers.openai.com/api/docs',
    supportUrl: 'https://help.openai.com/',
    note: 'Create an API key in the OpenAI dashboard.',
};

// ===== CUSTOMIZE 4: which SillyTavern settings your provider shows ==========
// While your provider is selected, hide the settings it does not support and show the ones it does.
// Names you can use are listed in SillyTavern.getContext().customProviders.controls
// (temperature, top_p, top_k, frequency_penalty, presence_penalty, seed, reasoning_effort, verbosity,
// function_calling, inline_media, web_search and more).
//
// Hiding a setting does not stop SillyTavern from sending its value: also list the field in
// custom_exclude_body (block 2). Showing a setting that the Custom connection does not send by itself
// means you add its value to the request in block 5.
/** @type {CustomProviderControls} */
const CONTROLS = {
    // Example: these two penalties are not offered for this provider.
    hide: ['frequency_penalty', 'presence_penalty'],
    show: [],
};

// ===== CUSTOMIZE 5: adjust each request =====================================
/**
 * Runs right before a request is sent, for requests that were built for your provider.
 * Change `request` in place. Typical uses: rename a parameter, drop one for some models, add one of your own.
 * @param {object} request The Chat Completion request SillyTavern built
 * @param {object} settings This extension's saved settings (see block 6)
 */
function adjustRequest(request, settings) {
    // Rename: OpenAI's current models take the response length as 'max_completion_tokens'.
    if (request.max_tokens !== undefined) {
        request.max_completion_tokens = request.max_tokens;
        delete request.max_tokens;
    }

    // Add a parameter SillyTavern has no setting for. Anything SillyTavern does not send by itself goes
    // through the "Additional Parameters" body, which is YAML text.
    if (settings.serviceTier !== 'auto') {
        addBodyParameter(request, 'service_tier', settings.serviceTier);
    }
}

// ===== CUSTOMIZE 6: your own settings =======================================
// Inputs of your own, shown inside the provider card while your provider is selected.
// Each one is saved with the extension's settings and handed to adjustRequest() above.
// Remove the entries, or the whole block's content, if your service needs none.
const DEFAULT_SETTINGS = {
    serviceTier: 'auto',
};

const OWN_INPUTS = [
    {
        key: 'serviceTier',
        label: 'Service tier',
        options: [
            { value: 'auto', label: 'Automatic (do not send)' },
            { value: 'default', label: 'Default' },
            { value: 'flex', label: 'Flex (cheaper, slower)' },
            { value: 'priority', label: 'Priority' },
        ],
    },
];

// ===== You should not need to change anything below =========================

const SETTINGS_KEY = `provider_${PROVIDER_ID}`;
const LOG_PREFIX = `[Provider: ${PROVIDER_LABEL}]`;
/** @type {Registration|null} */
let registration = null;

/** Reads this extension's saved settings, filling in defaults. */
function getSettings() {
    const { extensionSettings } = SillyTavern.getContext();
    extensionSettings[SETTINGS_KEY] = { ...DEFAULT_SETTINGS, ...extensionSettings[SETTINGS_KEY] };
    return extensionSettings[SETTINGS_KEY];
}

/** Whether this provider is the connection that is selected right now. For the interface only, see onRequestReady(). */
function isActive() {
    return Boolean(registration) && SillyTavern.getContext().customProviders.active() === registration.id;
}

/**
 * Adds one field to the request's "Additional Parameters" body for this request only.
 * The user's own Additional Parameters are kept and are not changed permanently.
 */
function addBodyParameter(request, name, value) {
    const line = `${name}: ${JSON.stringify(value)}`;
    request.custom_include_body = [request.custom_include_body, line].filter(Boolean).join('\n');
}

/**
 * @param {object} request The request SillyTavern built
 * @param {{customProviderId: string|null}} [context] Says which provider the request was built for
 */
function onRequestReady(request, context) {
    // Compare with the request's own provider, not with what is selected now:
    // the user can switch providers while a request is still being prepared.
    if (registration && context?.customProviderId === registration.id) {
        adjustRequest(request, getSettings());
    }
}

/** Puts the inputs of block 6 into the provider card. SillyTavern empties that area when another connection takes over. */
function renderOwnInputs() {
    const slot = document.getElementById('custom_provider_extension_settings');
    if (!slot || !isActive() || slot.childElementCount) {
        return;
    }

    const settings = getSettings();
    for (const input of OWN_INPUTS) {
        const label = document.createElement('label');
        label.textContent = input.label;
        const select = document.createElement('select');
        select.className = 'text_pole';
        for (const option of input.options) {
            select.add(new Option(option.label, option.value));
        }
        select.value = settings[input.key];
        select.addEventListener('change', () => {
            settings[input.key] = select.value;
            SillyTavern.getContext().saveSettingsDebounced();
        });
        label.append(select);
        slot.append(label);
    }
}

/** Runs on "activate" and "enable". Both can fire, so registering twice must be harmless. */
export function onActivate() {
    if (registration) {
        return;
    }

    const { customProviders, eventSource, eventTypes } = SillyTavern.getContext();
    if (!customProviders || customProviders.apiVersion !== 1) {
        console.warn(`${LOG_PREFIX} This SillyTavern version does not support Custom providers (API version 1). Nothing was added.`);
        return;
    }

    try {
        // SillyTavern works out which extension this call comes from, so there is no extension name to maintain here.
        registration = customProviders.register(PROVIDER_ID, {
            label: PROVIDER_LABEL,
            defaults: CONNECTION,
            models: MODELS,
            auth: AUTH,
            controls: CONTROLS,
            ...LINKS,
        });
    } catch (error) {
        // An invalid definition is rejected with a message that names the field.
        console.error(`${LOG_PREFIX} Could not register the provider:`, error);
        return;
    }

    eventSource.on(eventTypes.CHAT_COMPLETION_SETTINGS_READY, onRequestReady);
    eventSource.on(eventTypes.CUSTOM_CONNECTION_CHANGED, renderOwnInputs);
    eventSource.on(eventTypes.CHATCOMPLETION_SOURCE_CHANGED, renderOwnInputs);
    renderOwnInputs();
}

/** Runs on "disable", "delete" and "clean". Connections the user saved keep working without the extension. */
export function onDisable() {
    if (!registration) {
        return;
    }

    const { eventSource, eventTypes } = SillyTavern.getContext();
    eventSource.removeListener(eventTypes.CHAT_COMPLETION_SETTINGS_READY, onRequestReady);
    eventSource.removeListener(eventTypes.CUSTOM_CONNECTION_CHANGED, renderOwnInputs);
    eventSource.removeListener(eventTypes.CHATCOMPLETION_SOURCE_CHANGED, renderOwnInputs);
    registration.unregister();
    registration = null;
    // SillyTavern empties the inputs area as well; this keeps it tidy even on an older version.
    document.getElementById('custom_provider_extension_settings')?.replaceChildren();
}
