# Feature Spec — Adham Settings: API Key Manager

**Document type:** Feature Specification
**Feature ID:** `FEAT-001`
**Status:** Draft — Phase 1
**Surface:** `settings/account` → `settings/api-keys` (new sub-route)
**Feeds into:** `services/model-gateway/`, `packages/ipc-types/src/commands/keychain.ts`, `apps/desktop/src/surfaces/settings/`
**Depends on:** IPC Contract Specs §2.1 (Keychain Commands), §4 (FastAPI Model Gateway)
**Brand:** Al Adham — referred to in-product as **Adham**

---

## 1. Feature Summary

The Adham API Key Manager is the user-facing settings panel that allows users to register, validate, and manage their own API keys for supported AI providers. Keys are stored exclusively in the OS-native keychain via `tauri-plugin-keychain` — never written to disk, never logged, never held in memory longer than a single request.

The Manager supports six providers at launch:

| Provider | Key prefix pattern | Models tier |
|---|---|---|
| **Anthropic** | `sk-ant-api03-...` | Premium — Claude 3.5, Claude 4 |
| **OpenAI** | `sk-proj-...` or `sk-...` | Premium — GPT-4o, o3, o4-mini |
| **Google** | `AIza...` | Premium — Gemini 2.5 Pro/Flash |
| **Kimi (Moonshot AI)** | `sk-...` | Premium — Moonshot v1 |
| **DeepSeek** | `sk-...` | Premium — DeepSeek R2, V3 |
| **OpenRouter** | `sk-or-v1-...` | All-in-one — any model via one key |

OpenRouter is positioned as the "all-in-one" option — a single key that unlocks access to every provider's model catalog without managing individual keys.

---

## 2. User Stories

1. **As a new user**, I want to add my Anthropic API key so that Adham can use Claude models on my behalf.
2. **As a power user**, I want to manage keys for multiple providers so that I can switch models across providers within a single conversation.
3. **As a security-conscious user**, I want to know that my API keys are stored in my OS keychain, not in a file on disk.
4. **As a user with one account**, I want to use OpenRouter as a single key to access all providers without juggling six separate keys.
5. **As a user**, I want to see whether each key is valid before relying on it, so I know my configuration is correct.
6. **As a user**, I want to remove a key permanently when I rotate credentials, including removing it from the OS keychain.

---

## 3. Scope

### In scope (Phase 1)

- Add/update/delete API keys per provider
- Key format validation (client-side prefix check before saving)
- Live key verification (one test API call per provider on save)
- Key status display: valid / invalid / untested / expired
- Provider health indicator (last-verified timestamp)
- OpenRouter special-case UI: shows "covers all providers" badge when set
- Settings route: `settings/api-keys`
- Keychain storage via existing `keychain_set` / `keychain_get` / `keychain_delete` commands
- Model gateway provider activation (notifies FastAPI sidecar which providers are available)

### Out of scope (deferred)

- OAuth-based login flows (Phase 3 — Identity)
- Organization-level API key policy overrides (Phase 7 — Enterprise)
- Team-shared key rotation (Phase 7)
- Usage metering / cost tracking per key (Phase 5)
- Key expiry notifications (Phase 5)

---

## 4. Architecture: Where Each Part Lives

```
┌─────────────────────────────────────────────────────┐
│  UI — apps/desktop/src/surfaces/settings/           │
│  ApiKeyManagerView.tsx                              │
│  ProviderKeyCard.tsx                                │
│  AddKeyDialog.tsx                                   │
│  useApiKeyManager.ts  (hook)                        │
└──────────────┬──────────────────────────────────────┘
               │  keychain_set / keychain_get /
               │  keychain_delete / keychain_exists
               ▼
┌─────────────────────────────────────────────────────┐
│  Rust Host — apps/desktop/src-tauri/                │
│  commands/keychain.rs   (existing — no changes)     │
│  commands/config.rs     (writes provider_active     │
│                          flags to config)           │
└──────────────┬──────────────────────────────────────┘
               │  POST /model-gateway/providers/activate
               │  (HTTP via sidecar base URL)
               ▼
┌─────────────────────────────────────────────────────┐
│  FastAPI — services/model-gateway/                  │
│  providers/registry.py  (in-memory provider state) │
│  routers/providers.py   (activation endpoint)       │
│  routers/verify.py      (key verification endpoint) │
└─────────────────────────────────────────────────────┘
```

**Key contract:** The UI never holds a raw API key in React state longer than the duration of the `keychain_set` call. After saving, the UI only stores the key's **existence status** and **masked display** — never the plaintext value. All subsequent reads for actual API calls go from FastAPI → Tauri reverse call → keychain_get.

---

## 5. Keychain Storage Schema

Each provider's key is stored in a separate keychain entry to allow independent rotation.

| Keychain service | Keychain key | Value |
|---|---|---|
| `adham.providers` | `anthropic.api_key` | Plaintext API key |
| `adham.providers` | `openai.api_key` | Plaintext API key |
| `adham.providers` | `google.api_key` | Plaintext API key |
| `adham.providers` | `kimi.api_key` | Plaintext API key |
| `adham.providers` | `deepseek.api_key` | Plaintext API key |
| `adham.providers` | `openrouter.api_key` | Plaintext API key |

Provider metadata (active/inactive, last verified, verification status) is stored separately in `config/user.json` via `tauri-plugin-store` — it is not sensitive and does not belong in the keychain.

```typescript
// packages/ipc-types/src/commands/api-keys.ts
export type ProviderId =
  | 'anthropic'
  | 'openai'
  | 'google'
  | 'kimi'
  | 'deepseek'
  | 'openrouter'

export type KeyVerificationStatus =
  | 'untested'     // Key saved but never verified
  | 'valid'        // Last verification passed
  | 'invalid'      // Last verification failed (bad key, revoked)
  | 'rate_limited' // Verified but hit rate limit during check
  | 'error'        // Network or provider error during verification

export interface ProviderKeyState {
  provider_id: ProviderId
  is_set: boolean                    // Derived from keychain_exists
  masked_key: string | null          // e.g. "sk-ant-...•••••••••••••rXkY" — last 4 shown
  verification_status: KeyVerificationStatus
  last_verified_at: string | null    // ISO 8601
  error_message: string | null       // Set when status is 'invalid' or 'error'
}
```

`ProviderKeyState` is constructed at load time by calling `keychain_exists` for each provider — **not** `keychain_get`. The raw key is never fetched into UI memory.

The `masked_key` display value is computed **once** at save time, stored in `user.json`, and shown for display only. It is not the key itself.

---

## 6. IPC Contracts Used (from `ipc-contract-specs.md`)

### Tauri Commands (no new commands required — existing §2.1 is sufficient)

```typescript
// Check if a key is set (called for each provider on view mount)
await invoke('keychain_exists', {
  service: 'adham.providers',
  key: 'anthropic.api_key',
})  // → boolean

// Save a new or updated key
await invoke('keychain_set', {
  service: 'adham.providers',
  key: 'anthropic.api_key',
  value: rawApiKey,           // Only in memory for this one await
})  // → void

// Remove a key permanently
await invoke('keychain_delete', {
  service: 'adham.providers',
  key: 'anthropic.api_key',
})  // → void
```

### New FastAPI Endpoints (additions to `services/model-gateway/`)

```
GET /model-gateway/providers
→ 200 ProviderRegistryResponse

POST /model-gateway/providers/{provider_id}/verify
Body: (no body — key is fetched from keychain via Tauri reverse call)
→ 200 VerifyKeyResponse

POST /model-gateway/providers/{provider_id}/activate
Body: { active: boolean }
→ 200 { provider_id, active, updated_at }
```

```typescript
export interface ProviderRegistryEntry {
  provider_id: ProviderId
  display_name: string
  icon_slug: string            // Used with Simple Icons CDN
  homepage_url: string
  docs_url: string
  key_prefix_hint: string      // e.g. "sk-ant-api03-"
  key_format_regex: string     // Client-side validation pattern
  is_active: boolean
  models_count: number         // Available models when key is valid
  verification_status: KeyVerificationStatus
  last_verified_at: string | null
}

export interface ProviderRegistryResponse {
  providers: ProviderRegistryEntry[]
  openrouter_covers_all: boolean  // true if openrouter key is set and valid
}

export interface VerifyKeyResponse {
  provider_id: ProviderId
  valid: boolean
  error_code: string | null       // e.g. "AUTH_FAILED", "QUOTA_EXCEEDED"
  error_message: string | null
  verified_at: string
  models_available: string[]      // List of model IDs confirmed accessible
}
```

---

## 7. UI Component Specification

### 7.1 Route

```
settings/api-keys
```

Accessible from `SettingsShell.tsx` sidebar nav item: **"API Keys"** with a `key` icon.

---

### 7.2 `ApiKeyManagerView.tsx` — Page Layout

```
┌────────────────────────────────────────────────────────────────┐
│  API Keys                                                      │
│  Manage your provider keys. Keys are stored in your system     │
│  keychain and never written to disk.                           │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ ✦  OpenRouter                    [ALL-IN-ONE]           │   │
│  │    One key for every provider                   [Set]   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                │
│  Individual providers                                          │
│                                                                │
│  ┌─────────────────────┐  ┌─────────────────────┐             │
│  │ ◎ Anthropic  ✓ Valid │  │ ◎ OpenAI   ✓ Valid  │             │
│  │ sk-ant-...••••rXkY  │  │ sk-proj-...•••uWzP  │             │
│  │ Verified 2h ago     │  │ Verified 5m ago     │             │
│  │ [Update] [Remove]   │  │ [Update] [Remove]   │             │
│  └─────────────────────┘  └─────────────────────┘             │
│                                                                │
│  ┌─────────────────────┐  ┌─────────────────────┐             │
│  │ ○ Google   Not set  │  │ ○ Kimi     Not set  │             │
│  │ Add your Gemini key │  │ Add Moonshot key    │             │
│  │ [Add key]           │  │ [Add key]           │             │
│  └─────────────────────┘  └─────────────────────┘             │
│                                                                │
│  ┌─────────────────────┐                                       │
│  │ ○ DeepSeek Not set  │                                       │
│  │ Add your key        │                                       │
│  │ [Add key]           │                                       │
│  └─────────────────────┘                                       │
│                                                                │
│  ℹ  Your keys are stored in macOS Keychain / Windows          │
│     Credential Manager. Adham never transmits your keys       │
│     to our servers.                                           │
└────────────────────────────────────────────────────────────────┘
```

**Layout rules:**
- OpenRouter card is always first and full-width, with a distinct `[ALL-IN-ONE]` badge
- If OpenRouter key is valid, individual provider cards show a muted `"Covered by OpenRouter"` note instead of `[Add key]` — but still allow adding individual keys to override
- Cards are 2-column grid on widths ≥ 768px, single column below
- No colored side borders on cards (per design anti-patterns)
- Status indicator: filled circle (`◎`) = key set, empty circle (`○`) = not set

---

### 7.3 `ProviderKeyCard.tsx` — Card States

**State: Not set**
```
○  {Provider Name}                 Not set
   {One-line description}
   [Add key]
```

**State: Set, untested**
```
◎  {Provider Name}              ● Untested
   sk-ant-...••••rXkY
   Added — not yet verified
   [Verify] [Update] [Remove]
```

**State: Set, valid**
```
◎  {Provider Name}              ✓ Valid
   sk-ant-...••••rXkY
   Verified {relative time}     {N} models
   [Update] [Remove]
```

**State: Set, invalid**
```
◎  {Provider Name}              ✗ Invalid
   sk-ant-...••••rXkY
   Key rejected — check your key or quota
   [Update] [Remove]
```

**State: Loading (verification in progress)**
```
◎  {Provider Name}              ⟳ Verifying...
   sk-ant-...••••rXkY
   [Cancel]
```

---

### 7.4 `AddKeyDialog.tsx` — Add / Update Key Dialog

Triggered by `[Add key]` or `[Update]` on any card.

```
┌──────────────────────────────────────────────────┐
│  Add Anthropic API key                    [✕]    │
├──────────────────────────────────────────────────┤
│                                                  │
│  API key                                         │
│  ┌──────────────────────────────────────────┐    │
│  │  sk-ant-api03-...               [Show]   │    │
│  └──────────────────────────────────────────┘    │
│  Expected format: sk-ant-api03-...               │
│                                                  │
│  Get your key at console.anthropic.com →         │
│                                                  │
│  ┌──────────────────────────────────────────┐    │
│  │ ☑  Verify key after saving               │    │
│  └──────────────────────────────────────────┘    │
│                                                  │
│  [Cancel]                        [Save key]      │
└──────────────────────────────────────────────────┘
```

**Validation rules (client-side, before save):**
- Input must not be empty
- Input must match the provider's `key_format_regex` (soft warning, not hard block — user can override with a confirmation)
- Input must be trimmed (leading/trailing whitespace stripped silently)
- Maximum input length: 512 characters
- If key already exists, show `[Update key]` instead of `[Save key]` with a note: "This will replace your current key."

**After save flow:**
1. `invoke('keychain_set', { service: 'adham.providers', key: '{provider}.api_key', value: trimmedKey })`
2. Compute and store `masked_key` in `user.json` via `config_set`
3. If "Verify key after saving" is checked (default: on): call `POST /model-gateway/providers/{id}/verify`
4. Close dialog, update card state with verification result
5. If verification fails: card enters `invalid` state, error message shown inline — key is **still saved** (user may have a valid key with a temporary error)

---

### 7.5 Remove Key Confirmation

```
┌──────────────────────────────────────────────────┐
│  Remove Anthropic key?                           │
├──────────────────────────────────────────────────┤
│                                                  │
│  This will permanently delete your key from      │
│  the system keychain. Any conversations or       │
│  tasks using Claude models will stop working.    │
│                                                  │
│  [Cancel]                   [Remove key]         │
└──────────────────────────────────────────────────┘
```

`[Remove key]` calls `keychain_delete` then `config_set` to clear the `masked_key` and reset `verification_status` to `untested`. The model gateway is notified via `POST /model-gateway/providers/{id}/activate` with `{ active: false }`.

---

## 8. `useApiKeyManager.ts` Hook Specification

```typescript
// apps/desktop/src/surfaces/settings/hooks/useApiKeyManager.ts

export interface UseApiKeyManagerReturn {
  providers: ProviderKeyState[]
  isLoading: boolean
  
  // Actions
  saveKey: (provider: ProviderId, rawKey: string, verifyAfterSave?: boolean) => Promise<SaveKeyResult>
  removeKey: (provider: ProviderId) => Promise<void>
  verifyKey: (provider: ProviderId) => Promise<VerifyKeyResponse>
  refreshAll: () => Promise<void>
}

export type SaveKeyResult =
  | { success: true; verification?: VerifyKeyResponse }
  | { success: false; error: AppError }
```

**Load sequence on mount:**
1. For each of 6 providers: call `keychain_exists` in parallel (6 concurrent invocations)
2. Read provider metadata from `config_get({ scope: 'user', key: 'api_keys.providers' })`
3. Merge results into `ProviderKeyState[]`
4. Fetch `GET /model-gateway/providers` to get `models_count` and `is_active` state
5. Set loading = false, render cards

**Key invariant:** `keychain_get` is never called from the hook. Raw key values never enter React state.

---

## 9. Model Gateway — Provider Verification Logic

**File:** `services/model-gateway/src/routers/verify.py`

Each provider has a minimal, low-cost verification call:

| Provider | Verification method | Cost |
|---|---|---|
| Anthropic | `POST /v1/messages` with `max_tokens: 1`, `claude-haiku` | ~$0.00001 |
| OpenAI | `GET /v1/models` (list only, no generation) | Free |
| Google | `GET /v1beta/models` (list only) | Free |
| Kimi | `GET /v1/models` (Moonshot API) | Free |
| DeepSeek | `GET /v1/models` | Free |
| OpenRouter | `GET /api/v1/models` (list only) | Free |

The verification call is:
1. FastAPI calls `GET http://127.0.0.1:{TAURI_IPC_PORT}/invoke` with command `keychain_get` to retrieve the key (reverse call — see IPC §6)
2. Makes the provider-specific verification HTTP call
3. Returns `VerifyKeyResponse` — never returns the key value in the response

**Failure handling:**
- `401 / 403` from provider → `valid: false`, `error_code: "AUTH_FAILED"`
- `429` from provider → `valid: true` (key exists, just rate limited), `error_code: "QUOTA_EXCEEDED"`, `rate_limited: true`
- Network timeout (5s) → `valid: false`, `error_code: "NETWORK_ERROR"`
- Provider API 5xx → `valid: false`, `error_code: "PROVIDER_ERROR"`, treated as retryable

---

## 10. OpenRouter Special Behavior

OpenRouter is the all-in-one case. When a valid OpenRouter key is present:

1. The `ProviderRegistryResponse.openrouter_covers_all` flag is `true`
2. The model gateway uses OpenRouter as the default routing layer for **all** providers
3. Individual provider keys, if also set, take priority over OpenRouter for that provider (direct API is always preferred over proxy for latency and cost reasons)
4. The UI shows an `[ALL-IN-ONE]` badge on the OpenRouter card
5. Provider cards that are not individually set show: `"Covered by OpenRouter — add a direct key to override"`

**Model catalog via OpenRouter:**
`GET /api/v1/models` returns the full OpenRouter model catalog. The model gateway maps these to the internal `ModelCatalog` used by the orchestrator. This is fetched once at key verification time and cached until next verification.

---

## 11. Security Controls

| Control | Implementation |
|---|---|
| Keys never written to disk | `tauri-plugin-keychain` only — confirmed from `tech-stack-decision.md` §7 |
| Keys never in React state | `keychain_get` not called from UI layer — existence check only |
| Keys never in FastAPI memory beyond request | Fetched via reverse call at invocation time, not at startup |
| Masked display is not the key | `masked_key` is a truncation stored in `user.json`, not a derivable form of the key |
| Preview window has no keychain access | `capabilities/preview-window.json` explicitly excludes all `keychain_*` commands |
| Verification call is minimal cost | List endpoints preferred; Anthropic uses 1-token generation only |
| No key logged | `tracing` and `structlog` must never include `service: "adham.providers"` values in log output — enforced by a custom log filter in `middleware/logging.py` |
| Removal is permanent | `keychain_delete` removes the entry from OS keychain entirely, not a soft-delete |

---

## 12. Error States

| Error | Where shown | Recovery action |
|---|---|---|
| `KEYCHAIN_ACCESS_DENIED` | Inline on card | "Adham needs keychain access. Check your system settings." + link to OS keychain permissions |
| `KEYCHAIN_WRITE_FAILED` | Dialog inline error | "Could not save key. Try again." + retry button |
| `SIDECAR_NOT_READY` | Page-level banner | "Verification unavailable — Adham services are starting." Auto-retries when sidecar ready |
| `AUTH_FAILED` (provider) | Card status: Invalid | "Key rejected by {Provider}. Check your key at {docs_url}." |
| `QUOTA_EXCEEDED` (provider) | Card status: Rate limited | "Key is valid but your quota is exhausted. Check your billing." |
| `NETWORK_ERROR` (provider) | Card status: Error | "Could not reach {Provider}. Check your connection." + [Retry verify] |

---

## 13. Settings Config Schema (`user.json`)

Non-sensitive provider metadata stored via `tauri-plugin-store`:

```typescript
// Config key: 'api_keys.providers'
// Stored via: config_set({ scope: 'user', key: 'api_keys.providers', value: providerMeta })

export interface ProviderMetaStore {
  [providerId: string]: {
    masked_key: string | null           // Display only — e.g. "sk-ant-...••••rXkY"
    verification_status: KeyVerificationStatus
    last_verified_at: string | null
    error_message: string | null
    added_at: string | null
  }
}
```

---

## 14. Phase 1 Delivery Checklist

### Rust (no new commands — all use existing §2.1)
- [ ] Confirm `keychain_exists` works in parallel for 6 concurrent calls
- [ ] Confirm `keychain_set` overwrites an existing entry without error
- [ ] Confirm `keychain_delete` on a non-existent key returns gracefully (not an error)

### FastAPI / model-gateway
- [ ] `GET /model-gateway/providers` returns registry with 6 entries
- [ ] `POST /model-gateway/providers/{id}/verify` implemented for all 6 providers
- [ ] Reverse call to `keychain_get` works from verify endpoint (see IPC §6)
- [ ] Logging middleware filters `adham.providers` service values from all log output
- [ ] Verification timeout set to 5 seconds per provider
- [ ] OpenRouter `models_count` populated from `/api/v1/models` catalog on verification

### UI
- [ ] `settings/api-keys` route registered in TanStack Router
- [ ] `ApiKeyManagerView.tsx` renders all 6 provider cards
- [ ] Load sequence uses `keychain_exists` only — never `keychain_get`
- [ ] `AddKeyDialog.tsx` client-side format validation for all 6 key prefixes
- [ ] Masked key computed and stored in `user.json` at save time
- [ ] Remove confirmation dialog implemented
- [ ] OpenRouter `[ALL-IN-ONE]` badge renders when key is valid
- [ ] All 6 error states from §12 handled with correct inline copy
- [ ] `ProviderKeyCard` renders correctly in all 5 card states
- [ ] No raw key value ever enters a React state variable or component prop
- [ ] Accessibility: all interactive elements keyboard-navigable, focus rings visible

### Security Review (before Phase 1 exit)
- [ ] Code review confirms `keychain_get` is not called from any UI file
- [ ] `preview-window.json` capability audit confirms no keychain access
- [ ] Log output reviewed — no key values in test run logs
- [ ] `masked_key` is never passed as an arg to any IPC command

---

## 15. Open Questions

| # | Question | Owner | Target |
|---|---|---|---|
| 1 | Should Kimi (Moonshot) be `api.moonshot.cn` (China) or the international endpoint? Affects reachability for non-CN users. | Backend | Phase 1 kickoff |
| 2 | If OpenRouter key is set and valid, should we auto-disable the "Add key" CTA for individual providers to reduce confusion? Or always show both? | Design | Phase 1 kickoff |
| 3 | Should verification be run automatically on a schedule (e.g., every 24h) or only on user action? Auto-verification could catch expired keys proactively. | Product | Phase 1 |
| 4 | The Anthropic verification call costs ~$0.00001 per verification. Should we skip the generation test and use a free endpoint if Anthropic adds one in future? | Backend | Monitor |
