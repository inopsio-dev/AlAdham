# Feature Spec: Adham Settings — Models

**Document type:** Feature Specification  
**Feature ID:** FEAT-009  
**Status:** Draft  
**Phase:** 1  
**Surface:** `settings/models`  
**Feeds into:** `services/model-gateway`, `services/orchestrator/services/modelgateway.py`, `packages/ipc-types/src/commands/`, `apps/desktop/src/surfaces/settings/`  
**Depends on:** FEAT-001 (API Key Manager — keys must be set before models are selectable), IPC Contract Specs §4 FastAPI Model Gateway, `07-config-schema.md` config schema  
**Brand:** Al Adham — referred to in-product as **Adham**

---

## 1. Feature Summary

The Adham Models Settings panel is the user-facing surface where users configure:

1. **Default model** — the fallback model used when no surface-specific override is set
2. **Per-surface model overrides** — independent model selections for Chat, Cowork, Code, and Design surfaces
3. **Model parameters** — temperature, max tokens, reasoning effort (where supported by the model)
4. **Model catalog browser** — searchable, filterable list of all available models from active providers

Model availability is fully derived from the API Key state managed in FEAT-001. A model is only selectable if its provider has a valid, verified API key registered in the OS keychain, or if a valid OpenRouter key is present (which covers all providers).

This surface does not manage API keys — it reads key status from the model gateway and links back to `settings/api-keys` when a provider is inactive.

---

## 2. User Stories

1. As a user, I want to set a default model so that every new conversation or task starts with my preferred model without manual selection.
2. As a power user, I want different models per surface so that I can use a fast model for chat and a reasoning model for Cowork tasks.
3. As a user, I want to adjust temperature and max tokens so that I can tune response behavior for different use cases.
4. As a user configuring Cowork, I want to set reasoning effort (for models that support extended thinking) so that I control cost vs. quality trade-offs on long tasks.
5. As a user, I want to see which models are available based on my active API keys, so I know exactly what I have access to.
6. As a user, I want to search and filter the model catalog so that I can find a specific model quickly across multiple providers.
7. As a user, I want surface overrides to clearly show "inherits default" so I know which surfaces are customised and which use the global fallback.

---

## 3. Scope

### In scope — Phase 1

- Default model selector
- Per-surface model override selectors (Chat, Cowork, Code, Design)
- Model parameters: temperature, max tokens, reasoning effort (streaming_extended_thinking)
- Model catalog view with provider filter and search
- Provider availability state derived from FEAT-001 key status
- Config persistence to `config/user.json` via `tauri-plugin-store`
- Link-out to `settings/api-keys` when a provider has no active key

### Out of scope — deferred

- Per-conversation model switching in the Chat surface (Phase 2 — handled in `ChatSurface`)
- Model cost estimator and usage metering (Phase 5)
- Organisation-level model policy overrides / allowlists (Phase 7 Enterprise)
- Model benchmarking or A/B comparison mode (Phase 6)
- Custom/self-hosted model endpoint registration (Phase 5)
- Prompt caching configuration (Phase 4)

---

## 4. Architecture — Where Each Part Lives

```
UI                            FastAPI                       Rust / Config
─────────────────────────     ──────────────────────────    ──────────────────────
ModelsView.tsx                GET /model-gateway/catalog    tauri-plugin-store
ModelSelectorDropdown.tsx     GET /model-gateway/providers  config/user.json
ParameterSliders.tsx          ──────────────────────────    ──────────────────────
SurfaceOverrideCard.tsx       services/modelgateway.py      No Rust changes needed
useModels.ts hook             catalog.py (new)              Existing config commands
                              registry.py
```

**Key architectural principle:** The UI never constructs a model list itself. It always fetches the catalog from the model gateway, which is the single source of truth for what is available based on active provider keys. This ensures that if a key is revoked or expires, the model list updates automatically on next load without any UI-side logic changes.

---

## 5. Model Catalog Source

The model gateway exposes a unified catalog endpoint that aggregates models from all providers with active, verified keys.

### New FastAPI Endpoint — `GET /model-gateway/catalog`

```python
# services/model-gateway/src/catalog.py

from pydantic import BaseModel
from typing import Literal

class ModelCapabilities(BaseModel):
    streaming: bool
    tool_use: bool
    vision: bool
    extended_thinking: bool        # reasoning effort support
    max_input_tokens: int
    max_output_tokens: int
    supports_temperature: bool     # some models ignore temperature (o-series)
    supports_max_tokens: bool

class ModelCatalogEntry(BaseModel):
    model_id: str                  # e.g. "claude-opus-4-5", "gpt-4o", "gemini-2.5-pro"
    display_name: str              # e.g. "Claude Opus 4.5"
    provider_id: str               # "anthropic" | "openai" | "google" | "kimi" | "deepseek" | "openrouter"
    provider_display_name: str     # e.g. "Anthropic"
    tier: Literal["premium", "standard", "fast"]
    capabilities: ModelCapabilities
    context_window: int            # in tokens
    is_available: bool             # True only if provider has valid key
    unavailable_reason: str | None # "No API key set" | "Key invalid" | null
    tags: list[str]                # ["reasoning", "vision", "code", "long-context"]
    release_date: str | None       # ISO 8601, for sorting

class ModelCatalogResponse(BaseModel):
    models: list[ModelCatalogEntry]
    default_model_id: str | None   # Current configured default, null if unset
    surface_overrides: dict[str, str | None]  # {"chat": "model_id", "cowork": null, ...}
```

**Catalog construction logic:**
1. Read active provider key states via Tauri reverse call to `keychain_exists`
2. For each active provider, return its known model list (static registry + OpenRouter dynamic catalog)
3. For inactive providers, include their models with `is_available: false` and a reason string
4. OpenRouter models are included under `provider_id: "openrouter"` with `is_available` based on OpenRouter key status
5. If both a direct provider key and an OpenRouter key are active, the direct provider takes precedence — models appear under their native provider ID with `is_available: true`

### Static Model Registry

The model gateway maintains a static registry in `services/model-gateway/src/registry.py` that defines known models per provider. This is the Phase 1 approach — it avoids a dynamic API call to enumerate models (which some providers don't support) while ensuring the catalog is predictable and testable.

**Launch catalog — Phase 1:**

| Provider | Model ID | Display Name | Tier | Extended Thinking |
|---|---|---|---|---|
| anthropic | claude-opus-4-5 | Claude Opus 4.5 | premium | Yes |
| anthropic | claude-sonnet-4-5 | Claude Sonnet 4.5 | premium | Yes |
| anthropic | claude-haiku-3-5 | Claude Haiku 3.5 | fast | No |
| openai | gpt-4o | GPT-4o | premium | No |
| openai | o4-mini | o4-mini | standard | Yes (reasoning effort) |
| openai | o3 | o3 | premium | Yes |
| google | gemini-2.5-pro | Gemini 2.5 Pro | premium | No |
| google | gemini-2.5-flash | Gemini 2.5 Flash | fast | No |
| kimi | moonshot-v1-128k | Moonshot v1 128K | standard | No |
| deepseek | deepseek-chat | DeepSeek V3 | standard | No |
| deepseek | deepseek-reasoner | DeepSeek R2 | premium | Yes |

OpenRouter models are fetched dynamically from `GET https://openrouter.ai/api/v1/models` at key verification time and cached in memory. The cache is invalidated when the OpenRouter key is re-verified.

---

## 6. Config Schema Extension

This feature extends `config/user.json` with a `models` block. This block **is missing from `07-config-schema.md`** and must be added in the config schema update that accompanies this spec.

```typescript
// packages/ipc-types/src/commands/models.ts

export type SurfaceId = "chat" | "cowork" | "code" | "design";

export interface ModelParameters {
  temperature: number | null;       // null = use model default. Range: 0.0–2.0
  max_tokens: number | null;        // null = use model default
  reasoning_effort: "low" | "medium" | "high" | null;  // null = not applicable
}

export interface SurfaceModelConfig {
  model_id: string | null;          // null = inherit default
  parameters: ModelParameters;
}

export interface ModelsConfig {
  default_model_id: string | null;  // null = unset, user must configure
  default_parameters: ModelParameters;
  surface_overrides: {
    [K in SurfaceId]: SurfaceModelConfig;
  };
}

// Stored at config key: "models"
// Scope: user
// Managed via: configset / configget (existing Tauri commands)
```

**Default value on first launch (written by config.rs if key is missing):**

```json
{
  "models": {
    "default_model_id": null,
    "default_parameters": {
      "temperature": null,
      "max_tokens": null,
      "reasoning_effort": null
    },
    "surface_overrides": {
      "chat":   { "model_id": null, "parameters": { "temperature": null, "max_tokens": null, "reasoning_effort": null } },
      "cowork": { "model_id": null, "parameters": { "temperature": null, "max_tokens": null, "reasoning_effort": null } },
      "code":   { "model_id": null, "parameters": { "temperature": null, "max_tokens": null, "reasoning_effort": null } },
      "design": { "model_id": null, "parameters": { "temperature": null, "max_tokens": null, "reasoning_effort": null } }
    }
  }
}
```

---

## 7. IPC Contracts

### Tauri Commands — no new commands required

The existing `config_get` and `config_set` commands from `commands/config.rs` handle all persistence. No new Rust commands are needed.

```typescript
// Read current model config
const modelsConfig = await invoke<ModelsConfig>("config_get", {
  scope: "user",
  key: "models"
});

// Write updated config
await invoke<void>("config_set", {
  scope: "user",
  key: "models",
  value: updatedModelsConfig
});
```

### New FastAPI Endpoints

```
GET  /model-gateway/catalog
  → ModelCatalogResponse
  → Reads active key states via Tauri reverse call
  → Constructs unified model list with availability

GET  /model-gateway/catalog/surface/{surface_id}
  → SurfaceModelConfig (resolved — never returns null model_id, falls back to default)
  → Used by Chat, Cowork, Code, Design surfaces to get their effective model at runtime
  → Returns resolved model_id + parameters for the surface
  → If surface override is null, returns default model config

PATCH /model-gateway/catalog/default
  Body: { model_id: string, parameters: ModelParameters }
  → Validates model_id exists and is_available
  → Persists via Tauri reverse call to config_set
  → 200 { model_id, parameters, updated_at }
  → 422 if model_id is not available

PATCH /model-gateway/catalog/surface/{surface_id}
  Body: { model_id: string | null, parameters: ModelParameters }
  → model_id: null clears the override (reverts to default)
  → Validates model_id if not null
  → Persists via config_set
  → 200 { surface_id, model_id, parameters, updated_at }
```

---

## 8. UI Component Specification

### 8.1 Route

`settings/models` — accessible from `SettingsShell.tsx` sidebar nav item **Models** with a `cpu` or `sparkles` icon from Lucide.

### 8.2 Page Layout — `ModelsView.tsx`

```
Models
Configure the default model and per-surface overrides.

┌─────────────────────────────────────────────────────────┐
│ Default Model                                           │
│ Used across all surfaces unless overridden below.       │
│                                                         │
│  [Claude Sonnet 4.5  ▾]    Anthropic · Premium         │
│                                                         │
│  Temperature  ────●──────────  0.7    [Reset]          │
│  Max tokens   ──────────●────  4096   [Reset]          │
│  Reasoning effort  ○ Low  ● Medium  ○ High  ○ Off      │
└─────────────────────────────────────────────────────────┘

Surface Overrides
Each surface can use a different model and parameters. Surfaces set to "Default" inherit the model above.

  Chat          [Default (Claude Sonnet 4.5)  ▾]  Edit params ›
  Cowork        [Claude Opus 4.5  ▾]              Edit params ›
  Code          [Default (Claude Sonnet 4.5)  ▾]  Edit params ›
  Design        [Default (Claude Sonnet 4.5)  ▾]  Edit params ›

All Models  [Search models...]   Filter: All  Anthropic  OpenAI  Google  Kimi  DeepSeek
┌──────────────────────────────────────────────────────────────────┐
│  ● Claude Opus 4.5        Anthropic  Premium  200K  🧠 ✦ 👁      │
│  ● Claude Sonnet 4.5      Anthropic  Premium  200K  🧠 ✦ 👁      │
│  ● Claude Haiku 3.5       Anthropic  Fast      48K     ✦        │
│  ● GPT-4o                 OpenAI    Premium  128K     ✦ 👁      │
│  ○ Gemini 2.5 Pro         Google    ──── Add Google key ────     │
└──────────────────────────────────────────────────────────────────┘
● = available  ○ = inactive provider
🧠 = extended thinking  ✦ = tool use  👁 = vision
```

### 8.3 `ModelSelectorDropdown.tsx`

Used in the Default Model section and each Surface Override row.

**Props:**
```typescript
interface ModelSelectorDropdownProps {
  value: string | null;           // Current model_id, or null for "Default"
  surfaceId?: SurfaceId;          // If set, first option is "Default (model_name)"
  availableModels: ModelCatalogEntry[];
  onSelect: (modelId: string | null) => void;
  disabled?: boolean;
}
```

**Dropdown structure:**
- If `surfaceId` is provided, first item is: `Default (resolved_model_name)` → sets `model_id: null`
- Then grouped by provider: **Anthropic**, **OpenAI**, **Google**, **Kimi**, **DeepSeek**, **OpenRouter**
- Unavailable models shown with muted text + lock icon + "Add key" link — they are not selectable
- Selected model shows: display name + tier badge + capability icons
- No colored side borders on items (design anti-pattern)
- Keyboard navigable: Arrow up/down, Enter to select, Escape to close

### 8.4 `ParameterSliders.tsx`

Shown inline for the Default Model block. Shown in a slide-out panel (`ParameterEditSheet.tsx`) for surface overrides.

```typescript
interface ParameterSlidersProps {
  modelId: string;                // Needed to determine which params are supported
  parameters: ModelParameters;
  capabilities: ModelCapabilities;
  onChange: (params: ModelParameters) => void;
  onReset: () => void;
}
```

**Parameter controls by model capability:**

| Parameter | Control | Range | Show if |
|---|---|---|---|
| Temperature | Slider + numeric input | 0.0 – 2.0, step 0.01 | `capabilities.supports_temperature === true` |
| Max tokens | Slider + numeric input | 256 – `capabilities.max_output_tokens` | `capabilities.supports_max_tokens === true` |
| Reasoning effort | Segmented control: Low / Medium / High / Off | — | `capabilities.extended_thinking === true` |

**Rules:**
- Slider and numeric input are in sync — editing one updates the other
- `null` value renders as "Model default" placeholder, not 0
- Reset sets the value back to `null` (model default), not to an arbitrary number
- If a model does not support a parameter (e.g., o3 ignores temperature), the slider is hidden entirely — not shown as disabled. A note explains: "This model uses a fixed temperature."
- When `reasoning_effort` is set to anything other than `null/Off`, `temperature` slider is hidden (reasoning models ignore temperature)

### 8.5 `SurfaceOverrideCard.tsx`

```typescript
interface SurfaceOverrideCardProps {
  surfaceId: SurfaceId;
  surfaceLabel: string;           // "Chat" | "Cowork" | "Code" | "Design"
  surfaceIcon: LucideIcon;
  config: SurfaceModelConfig;     // model_id (null = inherit) + parameters
  resolvedModelName: string;      // Effective model name after inheritance
  availableModels: ModelCatalogEntry[];
  defaultModelId: string | null;
  onUpdate: (config: SurfaceModelConfig) => void;
}
```

**Card states:**
- `model_id === null`: Shows `Default (resolved_model_name)` — badge "Inherited"
- `model_id !== null`: Shows override model name — badge "Custom" in teal
- "Edit params ›" opens `ParameterEditSheet` for that surface

### 8.6 `ModelCatalogBrowser.tsx`

Full-width section below the surface overrides. Shows all models regardless of availability.

- **Search:** Full-text search across model ID, display name, and tags
- **Provider filter:** Pill buttons — All, Anthropic, OpenAI, Google, Kimi, DeepSeek, OpenRouter
- **Tier filter:** All, Premium, Standard, Fast
- **Capability filter:** Tool use, Vision, Extended thinking, Long context (>100K)
- **Sort:** Default (provider → tier → name), Newest first, Context window (largest first)

Each row shows:
- Availability dot (filled teal = available, muted ring = inactive)
- Model display name + provider badge
- Context window
- Capability icon pills
- If unavailable: "Add [Provider] key →" link to `settings/api-keys`

### 8.7 `ParameterEditSheet.tsx`

A right-side sheet (not a modal) that opens when "Edit params ›" is clicked on a Surface Override card.

- Shows `ModelSelectorDropdown` for that surface
- Shows `ParameterSliders` for the selected model
- "Reset to default" clears all parameter overrides for that surface
- "Clear override" sets `model_id: null` and resets all params — surface reverts fully to default
- Auto-saves on every change (debounced 500ms) — no explicit Save button
- Keyboard: Escape closes the sheet

---

## 9. `useModels.ts` Hook Specification

```typescript
// apps/desktop/src/surfaces/settings/hooks/useModels.ts

export interface UseModelsReturn {
  catalog: ModelCatalogEntry[];
  config: ModelsConfig | null;
  isLoading: boolean;
  isSaving: boolean;

  // Actions
  setDefaultModel: (modelId: string, params?: Partial<ModelParameters>) => Promise<void>;
  setSurfaceOverride: (surfaceId: SurfaceId, modelId: string | null, params?: Partial<ModelParameters>) => Promise<void>;
  updateDefaultParameters: (params: Partial<ModelParameters>) => Promise<void>;
  updateSurfaceParameters: (surfaceId: SurfaceId, params: Partial<ModelParameters>) => Promise<void>;
  clearSurfaceOverride: (surfaceId: SurfaceId) => Promise<void>;
  resetAllToDefaults: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
}
```

**Load sequence on mount:**
1. `GET /model-gateway/catalog` — fetch full catalog with availability
2. `invoke("config_get", { scope: "user", key: "models" })` — fetch persisted config
3. Merge: catalog provides available models + capabilities; config provides selections
4. If config key `"models"` does not exist, write the default config block on first load
5. Set `isLoading: false`, render

**Save flow:**
- All saves go through `PATCH /model-gateway/catalog/default` or `PATCH /model-gateway/catalog/surface/{id}`
- FastAPI endpoint validates and persists via Tauri reverse call to `config_set`
- UI does an optimistic update immediately, reverts on error
- `isSaving: true` shown during the patch request

**Key invariant:** Model parameters are never validated against hardcoded range constants in the UI. The catalog entry's `ModelCapabilities` object drives all min/max/show logic. If the backend registry updates a model's parameter ranges, the UI reflects it automatically on next catalog fetch.

---

## 10. Model Availability and Provider State

### Link to FEAT-001 (API Key Manager)

The Models surface is downstream of FEAT-001. It reads provider availability but never writes to keychain or provider activation state. The relationship is:

```
FEAT-001 API Keys               FEAT-009 Models
────────────────────            ────────────────────────────────
User sets Anthropic key    →    Anthropic models become available
User removes OpenAI key    →    OpenAI models become unavailable
OpenRouter key set         →    All-in-one: all providers covered
```

When a user clicks "Add [Provider] key →" in the catalog browser, they are navigated to `settings/api-keys` with the provider pre-scrolled into view. This is a TanStack Router navigation with a `?provider=openai` search param that `ApiKeyManagerView` reads on mount.

### Provider Availability Banner

If `config.default_model_id` is set but the model is no longer available (key was removed), the Default Model section shows a warning banner:

```
⚠  Claude Opus 4.5 is unavailable — your Anthropic key is invalid or removed.
   Update your key in API Keys settings, or select a different default model.
   [Go to API Keys]  [Choose another model]
```

The model gateway returns `is_available: false` for this model in the catalog. The UI detects the mismatch on load and shows the banner. No automatic model switching — the user must take an explicit action.

---

## 11. Integration with Orchestrator at Runtime

The orchestrator's model gateway reads the resolved model config for each task via `GET /model-gateway/catalog/surface/{surface_id}`. This is the runtime integration point — it does not read `config/user.json` directly.

```python
# services/orchestrator/services/modelgateway.py

async def get_model_for_surface(surface_id: str) -> ResolvedModelConfig:
    """
    Returns the effective model_id and parameters for a surface.
    Falls back to default model if no surface override is set.
    Raises ModelUnavailableError if the resolved model has no active key.
    """
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"http://127.0.0.1:{SIDECAR_PORT}/model-gateway/catalog/surface/{surface_id}"
        )
        resp.raise_for_status()
        return ResolvedModelConfig(**resp.json())
```

If `ModelUnavailableError` is raised at task start, the orchestrator returns an error event to the UI stream:

```json
{ "type": "error", "code": "MODEL_UNAVAILABLE", "message": "No active key for Anthropic. Go to Settings → API Keys.", "surface": "cowork" }
```

The UI handles this event in `useTaskStream.ts` and shows the provider error prompt without crashing the session.

---

## 12. Error States

| Error | Where shown | Recovery action |
|---|---|---|
| `CATALOG_LOAD_FAILED` | Full-page error in ModelsView | "Retry" button — re-fetches catalog |
| `MODEL_SAVE_FAILED` | Inline toast below the selector that failed | Auto-retry once, then "Try again" |
| `MODEL_UNAVAILABLE` (at task time) | Error event in task stream UI | Link to settings/api-keys |
| Default model not set | Warning banner on ModelsView | "Choose a default model" CTA highlights the selector |
| Surface override uses unavailable model | Inline badge "Unavailable" on the surface card | "Fix" → clear override or go to API Keys |

---

## 13. Settings Config Schema Update Required

This spec requires the following addition to `07-config-schema.md`. It must be applied before Phase 1 begins:

```json
// Addition to config/user.json documented schema:
"models": {
  "default_model_id": "string | null",
  "default_parameters": {
    "temperature": "number | null",
    "max_tokens": "number | null",
    "reasoning_effort": "\"low\" | \"medium\" | \"high\" | null"
  },
  "surface_overrides": {
    "chat":   { "model_id": "string | null", "parameters": { ... } },
    "cowork": { "model_id": "string | null", "parameters": { ... } },
    "code":   { "model_id": "string | null", "parameters": { ... } },
    "design": { "model_id": "string | null", "parameters": { ... } }
  }
}
```

This block was confirmed missing from `07-config-schema.md` during the FEAT-009 gap analysis.

---

## 14. Phase 1 Delivery Checklist

### FastAPI — `services/model-gateway`

- [ ] `GET /model-gateway/catalog` returns full catalog with availability derived from keychain state
- [ ] `GET /model-gateway/catalog/surface/{surface_id}` returns resolved model config (never null model_id)
- [ ] `PATCH /model-gateway/catalog/default` validates model availability before persisting
- [ ] `PATCH /model-gateway/catalog/surface/{surface_id}` validates and persists
- [ ] Static model registry populated for all 10 launch models (table in §5)
- [ ] OpenRouter dynamic catalog fetched and cached at key verification time
- [ ] Catalog returns `is_available: false` + `unavailable_reason` for inactive providers
- [ ] `ModelUnavailableError` propagated as structured error event in orchestrator task stream

### UI — `apps/desktop/src/surfaces/settings`

- [ ] `settings/models` route registered in TanStack Router
- [ ] `ModelsView.tsx` renders all sections: Default, Surface Overrides, Catalog Browser
- [ ] `ModelSelectorDropdown` groups models by provider, marks unavailable correctly
- [ ] `ParameterSliders` hides unsupported parameters per `ModelCapabilities`
- [ ] `SurfaceOverrideCard` shows "Inherited" vs "Custom" badge correctly
- [ ] `ParameterEditSheet` auto-saves with 500ms debounce
- [ ] `ModelCatalogBrowser` search + provider/tier/capability filters working
- [ ] "Add [Provider] key →" link navigates to `settings/api-keys?provider={id}`
- [ ] Unavailable default model banner shown when key is removed post-config
- [ ] `useModels.ts` loads catalog and config in parallel, merges correctly
- [ ] First-launch default config written to `user.json` if `models` key is missing
- [ ] All interactive elements keyboard-navigable with visible focus rings

### Config Schema

- [ ] `models` block added to `07-config-schema.md`
- [ ] `packages/ipc-types/src/commands/models.ts` added and exported from `index.ts`
- [ ] `packages/shared-types/src/task-run.ts` references `SurfaceId` from ipc-types (not redefined)

### Integration

- [ ] `services/orchestrator/services/modelgateway.py` reads surface model via `/catalog/surface/{id}` — not from `user.json` directly
- [ ] `MODEL_UNAVAILABLE` error code handled in `useTaskStream.ts` with correct UI prompt
- [ ] Catalog browser "unavailable" rows link to `settings/api-keys` with correct `?provider=` param

---

## 15. Open Questions

| # | Question | Owner | Target |
|---|---|---|---|
| 1 | Should per-surface parameter overrides be independent of the per-surface model? E.g., can a user keep the default model but change only temperature for Cowork? Current spec says yes — confirm with Product. | Product | Phase 1 kickoff |
| 2 | If the user selects DeepSeek R2 (extended thinking) as default, but then overrides Cowork with Claude Haiku (no extended thinking), should the reasoning effort slider disappear from the Cowork override panel? Current spec says yes — hide unsupported params. | Design | Phase 1 |
| 3 | OpenRouter routes to the same underlying models as direct providers. Should the catalog deduplicate? E.g., show "Claude Opus 4.5" once with a "via OpenRouter" badge if no direct Anthropic key, rather than two entries? | Backend + Design | Phase 1 |
| 4 | Should the `default_model_id: null` state (unset) be an allowed shipping state, or should Phase 1 enforce a hard default (e.g., `claude-haiku-3-5`)? | Product | Phase 1 kickoff |
| 5 | Model registry is static in Phase 1. What is the update mechanism for new models? Manual registry update + app release, or a remote manifest endpoint? | Backend | Phase 3 |
