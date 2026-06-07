# Feature Spec — Adham Settings: Connectors

**Document type:** Feature Specification
**Feature ID:** `FEAT-003`
**Status:** Draft — Phase 3
**Surface:** `settings/connectors`
**Feeds into:**
- `services/orchestrator/src/routers/connectors.py`
- `services/orchestrator/src/routers/oauth.py`
- `crates/permission-engine/src/grants.rs`
- `apps/desktop/src/surfaces/settings/connectors/`
- `packages/shared-types/src/connector.ts`

**Depends on:**
- `FEAT-001` API Key Manager — keychain infrastructure
- `FEAT-002` Extensions Manager — MCP runtime, process supervisor, permission grant model
- `IPC Contract Specs §2.3` (Permission Commands), `§2.5` (Extension Commands), `§3.4` (MCP State Events)
- `10-skills-plugins-connectors.md`, `05-mcp-and-server-model.md`
- `07-config-schema.md`, `15-clone-architecture.md`, `17-adham-desktop-tech-spec.md`

**Brand:** Al Adham — referred to in-product as **Adham**

---

## 1. Feature Summary

Connectors are Adham's integration layer for **authenticated external services**. Where Extensions (FEAT-002) install and supervise local MCP server processes, Connectors connect Adham to cloud services, SaaS tools, and remote APIs — using OAuth 2.0, PAT (Personal Access Token), or API key authentication flows managed entirely within the app.

A connected service exposes tools that are registered into Adham's central tool catalog and are available across all surfaces: Chat, Cowork (Orchestrator), Code, and Design. Each connector is a **named, authenticated MCP provider** with a scoped permission grant, a live connection state, and an explicit tool inventory visible to the user.

Connectors differ from Extensions in four critical ways:

| Dimension | Extensions (FEAT-002) | Connectors (FEAT-003) |
|---|---|---|
| Runtime | Local process (stdio) | Remote HTTP/SSE or FastAPI-proxied |
| Auth | Config fields + keychain secrets | OAuth 2.0 / PAT / API key — user account-level |
| Risk surface | Local filesystem + commands | User's cloud accounts and external data |
| Trust model | `PermissionClass` + trust tier | OAuth scope review + data scope grant |
| Process supervisor | Yes — Rust spawns process | No process — FastAPI manages HTTP client |
| Revocation | Disable or uninstall | Disconnect + OAuth token revocation |

---

## 2. Connector Catalog (Launch Set — Phase 3)

### 2.1 Tier 1 — Google Workspace (OAuth 2.0 — Single Account Flow)

One Google account connection unlocks all Google services the user grants scope for. Scopes are selected individually during the connect flow.

| Service | Connector ID | Tools exposed | OAuth scope |
|---|---|---|---|
| **Gmail** | `google.gmail` | `list_emails`, `read_email`, `search_emails`, `send_email`, `create_draft`, `move_to_trash`, `label_email` | `gmail.readonly` + `gmail.send` + `gmail.modify` |
| **Google Drive** | `google.drive` | `list_files`, `read_file`, `search_files`, `create_file`, `update_file`, `move_file`, `share_file`, `delete_file` | `drive.readonly` + `drive.file` |
| **Google Docs** | `google.docs` | `read_doc`, `create_doc`, `update_doc`, `append_to_doc`, `export_doc` | `documents` |
| **Google Sheets** | `google.sheets` | `read_sheet`, `write_cells`, `create_spreadsheet`, `append_rows`, `get_range` | `spreadsheets` |
| **Google Calendar** | `google.calendar` | `list_events`, `create_event`, `update_event`, `delete_event`, `check_availability`, `list_calendars` | `calendar.readonly` + `calendar.events` |
| **Google Tasks** | `google.tasks` | `list_tasks`, `create_task`, `complete_task`, `delete_task` | `tasks` |
| **Google Contacts** | `google.contacts` | `list_contacts`, `search_contacts`, `read_contact` | `contacts.readonly` |

> **Architecture note:** All Google connectors share one OAuth credential stored in keychain under `adham.connectors` / `google.oauth_tokens` (JSON: `{ access_token, refresh_token, expiry }`). Scope expansion (adding Gmail after only Drive was granted) triggers an **incremental OAuth consent** flow, not a full re-auth.

---

### 2.2 Tier 1 — Microsoft / Outlook (OAuth 2.0 — Microsoft Identity Platform)

| Service | Connector ID | Tools exposed | MS Graph scope |
|---|---|---|---|
| **Outlook Mail** | `microsoft.outlook` | `list_emails`, `read_email`, `search_emails`, `send_email`, `create_draft`, `move_email`, `flag_email` | `Mail.Read` `Mail.Send` `Mail.ReadWrite` |
| **OneDrive** | `microsoft.onedrive` | `list_files`, `read_file`, `upload_file`, `create_folder`, `move_file`, `share_file`, `delete_file` | `Files.Read` `Files.ReadWrite` |
| **Teams** | `microsoft.teams` | `list_channels`, `read_messages`, `post_message`, `list_chats`, `send_chat_message` | `ChannelMessage.Read.All` `Chat.ReadWrite` |
| **SharePoint** | `microsoft.sharepoint` | `list_sites`, `list_documents`, `read_document`, `upload_document` | `Sites.Read.All` `Sites.ReadWrite.All` |
| **Outlook Calendar** | `microsoft.calendar` | `list_events`, `create_event`, `update_event`, `delete_event`, `check_free_busy` | `Calendars.Read` `Calendars.ReadWrite` |
| **To Do** | `microsoft.todo` | `list_tasks`, `create_task`, `complete_task`, `delete_task`, `list_lists` | `Tasks.Read` `Tasks.ReadWrite` |

> **Architecture note:** Microsoft Graph API is the single endpoint for all Microsoft connectors. One OAuth credential covers all, stored under `adham.connectors` / `microsoft.oauth_tokens`. Tenant-level OAuth is supported for enterprise accounts (Phase 7 enterprise governance).

---

### 2.3 Tier 1 — GitHub (OAuth 2.0 or PAT)

Connector ID: `github`

| Tool | Scope required |
|---|---|
| `list_repos` | `repo` or `public_repo` |
| `read_file` | `repo` |
| `search_code` | `repo` |
| `list_issues` | `repo` |
| `create_issue` | `repo` |
| `update_issue` | `repo` |
| `list_pull_requests` | `repo` |
| `create_pull_request` | `repo` |
| `review_pull_request` | `repo` |
| `create_branch` | `repo` |
| `commit_files` | `repo` |
| `list_actions_runs` | `actions:read` |
| `trigger_workflow` | `actions:write` |
| `list_notifications` | `notifications` |

**Auth:** User selects OAuth (recommended — scoped per repo) or PAT (for CI/CD and automation contexts). PAT stored in keychain under `adham.connectors` / `github.pat`. OAuth tokens under `adham.connectors` / `github.oauth_tokens`.

---

### 2.4 Tier 1 — Notion (OAuth 2.0)

Connector ID: `notion`

| Tool | Description |
|---|---|
| `list_databases` | List all accessible Notion databases |
| `query_database` | Query a database with filters and sorts |
| `read_page` | Read a full page including blocks |
| `create_page` | Create a new page in a database or as child of a page |
| `update_page` | Update page properties |
| `append_blocks` | Append content blocks to a page |
| `search_pages` | Full-text search across accessible content |
| `list_comments` | List comments on a page |
| `create_comment` | Add a comment to a page |

**Auth:** OAuth 2.0 with Notion's integration auth flow. Access is workspace-level — user authorizes specific databases and pages during connect flow. Token stored under `adham.connectors` / `notion.oauth_tokens`.

---

### 2.5 Tier 1 — Slack (OAuth 2.0)

Connector ID: `slack`

| Tool | Scope |
|---|---|
| `list_channels` | `channels:read` |
| `read_channel_history` | `channels:history` |
| `send_message` | `chat:write` |
| `update_message` | `chat:write` |
| `list_dms` | `im:read` |
| `read_dm_history` | `im:history` |
| `send_dm` | `im:write` |
| `search_messages` | `search:read` |
| `list_users` | `users:read` |
| `upload_file` | `files:write` |
| `list_reactions` | `reactions:read` |
| `add_reaction` | `reactions:write` |

**Auth:** Slack OAuth with bot token (`xoxb-...`). User installs Adham as a Slack app into their workspace. Token stored under `adham.connectors` / `slack.oauth_tokens`.

---

### 2.6 Tier 1 — Linear (OAuth 2.0)

Connector ID: `linear`

| Tool | Description |
|---|---|
| `list_issues` | List issues with optional filters |
| `read_issue` | Read full issue detail |
| `create_issue` | Create an issue in a team |
| `update_issue` | Update state, assignee, priority, labels |
| `list_projects` | List projects |
| `list_teams` | List workspace teams |
| `create_comment` | Comment on an issue |
| `search_issues` | Search across issues |

**Auth:** OAuth 2.0. Token under `adham.connectors` / `linear.oauth_tokens`.

---

### 2.7 Tier 1 — Asana (OAuth 2.0)

Connector ID: `asana`

| Tool | Description |
|---|---|
| `list_workspaces` | List Asana workspaces |
| `list_projects` | List projects in a workspace |
| `list_tasks` | List tasks in a project |
| `read_task` | Read full task detail |
| `create_task` | Create a task in a project |
| `update_task` | Update task fields |
| `complete_task` | Mark task complete |
| `create_subtask` | Create a subtask |
| `list_sections` | List sections in a project |
| `add_comment` | Comment on a task |

**Auth:** OAuth 2.0. Token under `adham.connectors` / `asana.oauth_tokens`.

---

### 2.8 Tier 2 — Jira / Confluence (OAuth 2.0 — Atlassian)

Connector ID: `atlassian.jira`, `atlassian.confluence`

**Jira tools:** `list_projects`, `list_issues`, `read_issue`, `create_issue`, `update_issue`, `transition_issue`, `add_comment`, `list_sprints`, `search_issues` (JQL)

**Confluence tools:** `list_spaces`, `list_pages`, `read_page`, `create_page`, `update_page`, `search_content`

**Auth:** Atlassian OAuth 2.0 (3LO). One auth covers both Jira and Confluence. Token under `adham.connectors` / `atlassian.oauth_tokens`.

---

### 2.9 Tier 2 — Airtable (OAuth 2.0 or PAT)

Connector ID: `airtable`

**Tools:** `list_bases`, `list_tables`, `list_records`, `read_record`, `create_record`, `update_record`, `delete_record`, `search_records`

**Auth:** OAuth 2.0 (recommended) or PAT. Token under `adham.connectors` / `airtable.oauth_tokens` or `airtable.pat`.

---

### 2.10 Tier 2 — HubSpot (OAuth 2.0)

Connector ID: `hubspot`

**Tools:** `list_contacts`, `read_contact`, `create_contact`, `update_contact`, `list_companies`, `read_company`, `create_deal`, `list_deals`, `update_deal`, `create_note`, `log_activity`

**Auth:** OAuth 2.0. Scopes: `crm.objects.contacts.read`, `crm.objects.contacts.write`, `crm.objects.companies.read`, `crm.objects.deals.read/write`. Token under `adham.connectors` / `hubspot.oauth_tokens`.

---

### 2.11 Tier 2 — Salesforce (OAuth 2.0 — Connected App)

Connector ID: `salesforce`

**Tools:** `query_records` (SOQL), `read_record`, `create_record`, `update_record`, `list_objects`, `search` (SOSL), `run_report`

**Auth:** OAuth 2.0 Connected App (org-level). Requires Salesforce admin to create a Connected App — documented in connector setup guide. Token under `adham.connectors` / `salesforce.oauth_tokens`.

---

### 2.12 Tier 2 — Figma (OAuth 2.0)

Connector ID: `figma`

**Tools:** `list_projects`, `list_files`, `read_file`, `list_frames`, `get_image_exports`, `get_comments`, `post_comment`, `read_components`

**Auth:** OAuth 2.0. Scopes: `files:read`, `file_comments:write`. Token under `adham.connectors` / `figma.oauth_tokens`.

---

### 2.13 Tier 2 — Dropbox (OAuth 2.0)

Connector ID: `dropbox`

**Tools:** `list_files`, `read_file`, `upload_file`, `create_folder`, `move_file`, `delete_file`, `share_file`, `search_files`

**Auth:** OAuth 2.0. Token under `adham.connectors` / `dropbox.oauth_tokens`.

---

### 2.14 Tier 3 — API Key Connectors (no OAuth)

These connectors use a single API key rather than OAuth. The connect flow is a simple key-entry form (same `secret` field type from FEAT-002 §3).

| Connector | ID | Key format | Tools |
|---|---|---|---|
| **Perplexity** | `perplexity` | `pplx-...` | `search`, `search_with_sources`, `deep_research` |
| **Brave Search** | `brave_search` | `BSA...` | `web_search`, `news_search`, `image_search` |
| **Exa** | `exa` | `exa-...` | `search`, `find_similar`, `get_contents` |
| **Tavily** | `tavily` | `tvly-...` | `search`, `search_context`, `search_qna` |
| **SendGrid** | `sendgrid` | `SG....` | `send_email`, `create_contact`, `add_to_list` |
| **Twilio** | `twilio` | SID + Auth Token | `send_sms`, `make_call`, `list_messages` |
| **Stripe** | `stripe` | `sk_live_...` | `list_customers`, `read_customer`, `list_invoices`, `list_payments` |
| **Resend** | `resend` | `re_...` | `send_email`, `create_contact`, `list_emails` |

---

### 2.15 Connector Roadmap (Phase 4+)

Phase 4 additions (confirmed demand):

| Connector | Auth type |
|---|---|
| **Monday.com** | OAuth 2.0 |
| **ClickUp** | OAuth 2.0 |
| **Trello** | OAuth 2.0 |
| **Zendesk** | OAuth 2.0 |
| **Intercom** | OAuth 2.0 |
| **Webflow** | OAuth 2.0 |
| **WordPress** | Application password |
| **Shopify** | OAuth 2.0 (per shop) |
| **PostgreSQL** | Connection string |
| **MySQL** | Connection string |
| **Supabase** | API key + service key |
| **Neon** | API key |
| **Pinecone** | API key |

---

## 3. Architecture

### 3.1 Process Model

Connectors are **not** local processes. They are managed entirely in the FastAPI sidecar as authenticated HTTP clients. No process spawning is involved.

```
┌─────────────────────────────────────────────────────────────────┐
│  UI — apps/desktop/src/surfaces/settings/connectors/            │
│  ConnectorsView.tsx       (catalog + connected list)            │
│  ConnectorDetailPane.tsx  (scopes, tools, account info)         │
│  ConnectFlow.tsx          (OAuth browser or PAT form)           │
│  hooks/useConnectors.ts                                         │
└──────────────────┬──────────────────────────────────────────────┘
                   │  Tauri commands
                   │  connector_list
                   │  connector_connect (triggers OAuth or PAT flow)
                   │  connector_disconnect
                   │  connector_refresh_token
                   │  connector_test
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│  Rust Host — crates/connector-bridge/                           │
│                                                                 │
│  oauth.rs      Opens system browser for OAuth flows             │
│              Listens on localhost callback server               │
│              Captures auth code, exchanges for tokens           │
│  keychain.rs   Stores/retrieves OAuth tokens (encrypted JSON)   │
│  token.rs      Token refresh logic (checks expiry, refreshes)   │
└──────────────────┬──────────────────────────────────────────────┘
                   │  Notifies FastAPI on token change
                   │  POST /connectors/{id}/token-updated
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│  FastAPI — services/orchestrator/src/routers/                   │
│  connectors.py     Connector registry, state, tool catalog      │
│  oauth.py          Token refresh worker, expiry monitoring      │
│  connector_tools/  One module per connector                     │
│  ├── google.py                                                  │
│  ├── microsoft.py                                               │
│  ├── github.py                                                  │
│  ├── notion.py                                                  │
│  ├── slack.py                                                   │
│  └── ...                                                        │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Connector Tool Invocation Path

```
Orchestrator plans task → needs "list_emails" tool
       ↓
Tool catalog lookup: list_emails → connector: google.gmail
       ↓
Permission check: connector_id=google.gmail, tool=list_emails, workspace=current
  → PermissionGrant lookup: reach_external_networks + google.gmail.mail.read
       ↓
FastAPI: connector_tools/google.py → GmailClient.list_emails(query)
  → Retrieves access_token from keychain via Tauri reverse call
  → GET https://gmail.googleapis.com/gmail/v1/users/me/messages
  → Token refresh if expired (transparent to orchestrator)
       ↓
Result returned to orchestrator → streamed to UI
       ↓
AuditEvent written: connector_id, tool, result_summary, timestamp
```

### 3.3 OAuth Token Storage Schema

All tokens stored in OS keychain under service `adham.connectors`:

```typescript
// packages/shared-types/src/connector.ts

export interface OAuthTokenBundle {
  access_token: string
  refresh_token: string | null    // null for non-refreshable tokens
  token_type: string              // "Bearer"
  scope: string                   // Space-separated granted scopes
  expiry_at: string               // ISO 8601 — used to pre-emptively refresh
  id_token?: string               // Google only
  account_email?: string          // Display: "ilyass@gmail.com"
  account_name?: string           // Display: "Ilyass Motya"
  account_avatar_url?: string     // For ConnectorCard display
}
```

| Keychain service | Key | Value |
|---|---|---|
| `adham.connectors` | `google.oauth_tokens` | `JSON(OAuthTokenBundle)` |
| `adham.connectors` | `microsoft.oauth_tokens` | `JSON(OAuthTokenBundle)` |
| `adham.connectors` | `github.oauth_tokens` | `JSON(OAuthTokenBundle)` |
| `adham.connectors` | `github.pat` | Raw PAT string |
| `adham.connectors` | `notion.oauth_tokens` | `JSON(OAuthTokenBundle)` |
| `adham.connectors` | `slack.oauth_tokens` | `JSON(OAuthTokenBundle)` |
| `adham.connectors` | `perplexity.api_key` | Raw key string |
| `adham.connectors` | `{id}.oauth_tokens` | Pattern for all OAuth connectors |
| `adham.connectors` | `{id}.api_key` | Pattern for all API key connectors |

---

## 4. OAuth 2.0 Connect Flow

All OAuth connectors use the **Authorization Code flow with PKCE** (RFC 7636). The system browser is used — no embedded WebView. This is safer, avoids credential phishing risk, and works with SSO/MFA.

### 4.1 Flow Sequence

```
1. User clicks [Connect] on a connector card in Adham

2. Rust (crates/connector-bridge/oauth.rs):
   a. Generates code_verifier (32 random bytes, base64url)
   b. Computes code_challenge = BASE64URL(SHA256(code_verifier))
   c. Starts a local HTTP server on a random port (e.g. localhost:51423)
   d. Builds authorization URL:
        https://accounts.google.com/o/oauth2/v2/auth
          ?client_id={ADHAM_GOOGLE_CLIENT_ID}
          &redirect_uri=http://localhost:51423/callback
          &response_type=code
          &scope={requested_scopes}
          &code_challenge={code_challenge}
          &code_challenge_method=S256
          &state={random_state}
          &access_type=offline    (Google: get refresh_token)
          &prompt=consent         (Google: always show consent screen)
   e. Opens system browser via `open::that(authorization_url)` (Rust crate)

3. User authenticates and approves scopes in browser

4. Provider redirects to http://localhost:51423/callback?code=...&state=...

5. Rust local server:
   a. Validates state matches (CSRF protection)
   b. Extracts authorization code
   c. POSTs to token endpoint with code + code_verifier
   d. Receives { access_token, refresh_token, expires_in, scope }
   e. Stores OAuthTokenBundle in keychain

6. Rust closes the local HTTP server
   Opens the success page in browser: "Adham is now connected to Google."
   Browser tab can be closed.

7. Rust emits CONNECTOR_STATE_CHANGED { connector_id, state: 'connected' } event

8. Adham UI:
   a. Receives event, updates connector card to "Connected"
   b. Shows connected account email + avatar
   c. Lists available tools

9. FastAPI POST /connectors/{id}/token-updated:
   a. Registers connector as active in SQLite
   b. Updates tool catalog with connector's tools
   c. Starts token expiry monitoring for this connector
```

### 4.2 OAuth App Registration Requirements

The Adham desktop app must register as an OAuth client with each provider. These are **public OAuth clients** (no client secret for PKCE flows). Required per provider:

| Provider | Registration | Redirect URI | Notes |
|---|---|---|---|
| Google | Google Cloud Console → OAuth 2.0 Client ID → Desktop app type | `http://localhost` (dynamic port) | Google Desktop app type allows localhost redirects on any port |
| Microsoft | Azure AD App Registration → Desktop + mobile | `http://localhost` | MSAL public client flow |
| GitHub | GitHub OAuth App or GitHub App | `http://localhost:{port}/callback` | Must register exact redirect URI — use fixed port |
| Notion | Notion integration settings | `http://localhost:{port}/callback` | Must register exact URI |
| Slack | Slack App settings | `http://localhost:{port}/callback` | Must register exact URI |
| Linear | Linear OAuth app | `http://localhost:{port}/callback` | Must register exact URI |
| Asana | Asana developer console | `http://localhost:{port}/callback` | Must register exact URI |
| Atlassian | Atlassian developer console | `http://localhost:{port}/callback` | Must register exact URI |
| Figma | Figma app settings | `http://localhost:{port}/callback` | Must register exact URI |
| Dropbox | Dropbox app console | `http://localhost:{port}/callback` | Must register exact URI |

> **Engineering note on fixed vs dynamic ports:** Google and Microsoft allow `http://localhost` with any port (they compare only the hostname). Other providers require exact redirect URI registration. For those, Adham will use a **fixed callback port** (e.g. `51423`) registered at app-build time. The port will be configurable in `config/user.json` for users with port conflicts. PKCE eliminates the security risk of a fixed port.

### 4.3 Token Refresh

FastAPI runs a background token refresh worker (`services/orchestrator/src/tasks/token_refresh.py`):

```python
# Runs every 5 minutes
async def refresh_expiring_tokens():
    for connector in get_active_connectors():
        token = await get_token_from_keychain(connector.id)
        if token.expiry_at - now() < timedelta(minutes=10):
            new_token = await refresh_oauth_token(connector, token.refresh_token)
            await store_token_in_keychain(connector.id, new_token)
            emit_event("CONNECTOR_TOKEN_REFRESHED", connector.id)
```

**Token expiry handling:**
- Access token valid → used directly
- Access token expired, refresh token valid → silent refresh before tool call
- Refresh token expired or revoked → connector enters `token_expired` state, user sees "Reconnect" banner

---

## 5. ConnectorsView.tsx — Main Screen

```
┌────────────────────────────────────────────────────────────────────┐
│  Connectors                                     [+ Add connector]  │
│  Connect Adham to external services and accounts                   │
│                                                                    │
│  CONNECTED  3                                                      │
│                                                                    │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │ [G]  Google Workspace           ● Connected                 │  │
│  │      ilyass@gmail.com  ·  Gmail, Drive, Docs, Calendar      │  │
│  │      7 services  ·  42 tools                                │  │
│  │                               [Manage scopes]  [Disconnect] │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │ [GH] GitHub                     ● Connected                 │  │
│  │      @ilyassmotya  ·  OAuth · 12 repos accessible           │  │
│  │      14 tools                                               │  │
│  │                               [Manage scopes]  [Disconnect] │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │ [S]  Slack                      ⚠ Token expired             │  │
│  │      INOPSIO workspace                                      │  │
│  │      Session expired — reconnect to continue                │  │
│  │                                           [Reconnect]       │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  ──────────────────────────────────────────────────────────────   │
│  AVAILABLE  (14 more)                                              │
│                                                                    │
│  [MS] Microsoft / Outlook   [N]  Notion   [L]  Linear             │
│  [A]  Asana   [J]  Jira   [At] Airtable   [F]  Figma              │
│  [Db] Dropbox   [Px] Perplexity   [Bs] Brave Search               │
│  [Gh] HubSpot   [Sf] Salesforce   [Tw] Twilio                     │
│                                              [Show all]            │
└────────────────────────────────────────────────────────────────────┘
```

**Status indicators:**
- `● Connected` — `--color-success` — token valid, tools available
- `● Syncing` — `--color-gold` animated — tool catalog refreshing
- `⚠ Token expired` — `--color-warning` — refresh token revoked, reconnect needed
- `⚠ Scope changed` — `--color-warning` — previously granted scope now unavailable
- `✕ Error` — `--color-error` — API unreachable or connector health check failed
- `○ Available` — `--color-text-faint` — not yet connected

---

## 6. Connect Flow UI — OAuth Connectors

Triggered by clicking an available connector card. A modal opens (not a full-page route).

### Step 1 — Service Overview + Scope Selection

```
┌──────────────────────────────────────────────────────────────┐
│  Connect Google Workspace                             [✕]    │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  [G]  Google Workspace                                       │
│  Connect your Google account to give Adham access to        │
│  your Google services. You choose which services.            │
│                                                              │
│  Select services to connect:                                 │
│                                                              │
│  ☑  Gmail             Read and send emails                  │
│     Tools: list_emails, read_email, send_email +4 more      │
│                                                              │
│  ☑  Google Drive      List, read, and manage files          │
│     Tools: list_files, read_file, upload_file +5 more       │
│                                                              │
│  ☑  Google Docs       Read and create documents             │
│     Tools: read_doc, create_doc, update_doc +2 more         │
│                                                              │
│  ☑  Google Sheets     Read and write spreadsheets           │
│     Tools: read_sheet, write_cells, create_spreadsheet +2   │
│                                                              │
│  ☑  Google Calendar   View and manage calendar events       │
│     Tools: list_events, create_event, delete_event +3 more  │
│                                                              │
│  ☐  Google Tasks      Manage tasks                          │
│     Tools: list_tasks, create_task, complete_task           │
│                                                              │
│  ☐  Google Contacts   Read your contacts                    │
│     Tools: list_contacts, search_contacts (read-only)       │
│                                                              │
│  Access level                                                │
│  ○  Read only — Adham can only read, never modify           │
│  ●  Read + write — Adham can read and make changes          │
│                                                              │
│  [Cancel]                         [Connect with Google →]   │
└──────────────────────────────────────────────────────────────┘
```

### Step 2 — Browser Opens

```
┌──────────────────────────────────────────────────────────────┐
│  Connect Google Workspace                             [✕]    │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│          ⟳  Waiting for Google authorization                │
│                                                              │
│          Your browser has been opened to authorize           │
│          Adham with your Google account.                     │
│                                                              │
│          Complete the sign-in in your browser.               │
│          This window will update automatically.              │
│                                                              │
│  [Cancel — I'll do this later]                               │
└──────────────────────────────────────────────────────────────┘
```

Tauri event `CONNECTOR_STATE_CHANGED { state: 'awaiting_auth' }` keeps this visible.

### Step 3 — Success

```
┌──────────────────────────────────────────────────────────────┐
│  Connected to Google Workspace                        [✕]   │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ✓  Connected as ilyass@gmail.com                           │
│                                                              │
│  Services connected:                                         │
│  ✓  Gmail  ·  ✓  Drive  ·  ✓  Docs  ·  ✓  Sheets           │
│  ✓  Calendar                                                 │
│                                                              │
│  42 tools are now available to Adham across all surfaces.   │
│                                                              │
│  These tools will be used when you ask Adham to work        │
│  with your emails, files, or calendar.                       │
│                                                              │
│                                            [Done]            │
└──────────────────────────────────────────────────────────────┘
```

---

## 7. Connect Flow UI — API Key Connectors

For connectors without OAuth (e.g. Perplexity, Brave Search):

```
┌──────────────────────────────────────────────────────────────┐
│  Connect Perplexity Search                            [✕]   │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  [Px] Perplexity                                             │
│  Give Adham access to Perplexity's search and research      │
│  tools. Requires a Perplexity API key.                       │
│                                                              │
│  Perplexity API key                                          │
│  ┌─────────────────────────────────────────────────┐        │
│  │  pplx-...                                       │  [👁]  │
│  └─────────────────────────────────────────────────┘        │
│  Expected format: pplx-...                                   │
│  Get your key at perplexity.ai/settings/api                 │
│                                                              │
│  ☑  Verify key after saving                                 │
│                                                              │
│  Tools this connector provides:                              │
│  search  ·  search_with_sources  ·  deep_research            │
│                                                              │
│  Key stored in macOS Keychain / Windows Credential Manager.  │
│  Never written to disk or transmitted to Adham servers.      │
│                                                              │
│  [Cancel]                                      [Connect]    │
└──────────────────────────────────────────────────────────────┘
```

On `[Connect]`:
1. `keychain_set` → `adham.connectors` / `perplexity.api_key`
2. If verify: `POST /connectors/perplexity/test` → FastAPI makes a test search call
3. `POST /connectors/perplexity/activate` → registers tools in catalog
4. Dialog closes, card shows `● Connected`

---

## 8. ConnectorDetailPane.tsx

Opens as a side panel when a connected connector card is selected.

```
┌───────────────────────────────────────────────┐
│  Google Workspace                      [✕]   │
│  ● Connected · ilyass@gmail.com               │
│  [avatar]  Ilyass Motya                       │
├───────────────────────────────────────────────┤
│  CONNECTED SERVICES                           │
│  ✓ Gmail        ✓ Drive                      │
│  ✓ Docs         ✓ Sheets                     │
│  ✓ Calendar     ✗ Tasks (not granted)         │
│  ✗ Contacts (not granted)                     │
│                  [Add more services]          │
├───────────────────────────────────────────────┤
│  TOOLS (42)                                   │
│  Gmail:          Drive:                       │
│  list_emails     list_files                   │
│  read_email      read_file                    │
│  send_email      upload_file                  │
│  search_emails   create_folder                │
│  create_draft    +4 more                      │
│  +2 more                                      │
│  [View all tools]                             │
├───────────────────────────────────────────────┤
│  ACCESS LEVEL                                 │
│  Read + write for all connected services      │
│                  [Change to read-only]        │
├───────────────────────────────────────────────┤
│  ACTIVITY (last 7 days)                       │
│  247 tool calls  ·  Last: 14m ago             │
│  Most used: read_email (89), list_files (54)  │
│                     [View audit log]          │
├───────────────────────────────────────────────┤
│  TOKEN                                        │
│  Refreshed: 2m ago                            │
│  Expires: in 58m (auto-refresh enabled)       │
│             [Force refresh]  [Reconnect]      │
├───────────────────────────────────────────────┤
│  DANGER ZONE                                  │
│          [Disconnect Google Workspace]        │
└───────────────────────────────────────────────┘
```

**`[Add more services]`** opens a scope expansion flow — incremental OAuth consent, requesting only the new scopes not yet granted. No full re-auth required.

**`[Disconnect Google Workspace]`** confirmation:
```
Disconnect Google Workspace?

This will revoke Adham's access to your Google account.
All 42 Google tools will be removed from Adham.

Adham will also attempt to revoke the OAuth token at Google.
You can reconnect at any time.

[Cancel]                   [Disconnect]
```

On confirm:
1. Rust: POST to Google token revocation endpoint (`https://oauth2.googleapis.com/revoke`)
2. `keychain_delete` for `adham.connectors` / `google.oauth_tokens`
3. `POST /connectors/google/deactivate` → removes tools from catalog
4. Connector card returns to `○ Available`

---

## 9. Connector Data Model

### 9.1 FastAPI SQLite Model

```python
# services/orchestrator/src/models/connector.py

class ConnectorRecord(SQLModel, table=True):
    id: str = Field(primary_key=True)           # e.g. "google", "github"
    connector_type: str                          # 'oauth' | 'pat' | 'api_key'
    display_name: str
    state: ConnectorState                        # ConnectorState enum
    account_email: str | None = None
    account_name: str | None = None
    granted_scopes: str | None = None           # Space-separated
    granted_services: str | None = None         # JSON list
    tool_count: int = 0
    connected_at: datetime | None = None
    last_used_at: datetime | None = None
    last_token_refresh: datetime | None = None
    token_expiry_at: datetime | None = None
    call_count_7d: int = 0

class ConnectorState(str, Enum):
    available = "available"
    connecting = "connecting"
    awaiting_auth = "awaiting_auth"
    connected = "connected"
    token_expired = "token_expired"
    scope_changed = "scope_changed"
    error = "error"
    disconnected = "disconnected"
```

### 9.2 TypeScript Shared Types

```typescript
// packages/shared-types/src/connector.ts

export interface ConnectorRecord {
  id: string
  connector_type: 'oauth' | 'pat' | 'api_key'
  display_name: string
  icon_slug: string                   // For Simple Icons CDN
  state: ConnectorState
  account_email: string | null
  account_name: string | null
  account_avatar_url: string | null
  granted_scopes: string[]
  granted_services: string[]
  tool_count: number
  connected_at: string | null
  last_used_at: string | null
  call_count_7d: number
  token_expiry_at: string | null
}

export interface ConnectorToolEntry {
  tool_name: string                   // e.g. "list_emails"
  display_name: string               // e.g. "List emails"
  description: string
  connector_id: string
  service_id: string | null          // e.g. "google.gmail"
  read_only: boolean
  permission_class: PermissionClass
}
```

---

## 10. FastAPI Endpoints

```
GET  /connectors
→ 200 { items: ConnectorRecord[], connected_count: number, total: number }

GET  /connectors/{connector_id}
→ 200 ConnectorRecord

GET  /connectors/{connector_id}/tools
→ 200 { tools: ConnectorToolEntry[] }

POST /connectors/{connector_id}/activate
Body: { granted_scopes?: string[], granted_services?: string[] }
→ 200 { connector_id, tool_count, tools: ConnectorToolEntry[] }
  (Called by Rust after token stored in keychain)

POST /connectors/{connector_id}/deactivate
→ 200 { connector_id, tools_removed: number }
  (Called on disconnect)

POST /connectors/{connector_id}/token-updated
→ 200 { connector_id, new_expiry: string }
  (Called by Rust after token refresh)

POST /connectors/{connector_id}/test
→ 200 { success: boolean, error?: string, latency_ms: number }
  (Live health test — retrieves token from keychain, makes minimal API call)

GET  /connectors/{connector_id}/audit
Query: { limit?, offset? }
→ 200 { items: ConnectorAuditEvent[], total: number }

GET  /connectors/tools/catalog
→ 200 { tools: ConnectorToolEntry[] }
  (All tools from all connected connectors — merged into orchestrator tool catalog)
```

---

## 11. IPC Commands (New Rust Commands)

```typescript
// New commands added to crates/connector-bridge/

// Open OAuth flow in system browser, returns when token received or cancelled
invoke('connector_connect', {
  connector_id: string,
  requested_scopes: string[],
  requested_services: string[]
}): Promise<ConnectorConnectResult>

// Revoke token at provider + delete from keychain
invoke('connector_disconnect', { connector_id: string }): Promise<void>

// Force immediate token refresh
invoke('connector_refresh_token', { connector_id: string }): Promise<void>

// Check if connector has valid token in keychain
invoke('connector_is_connected', { connector_id: string }): Promise<boolean>

// List all connector connection states (existence check only — no tokens returned)
invoke('connector_list'): Promise<ConnectorStateSnapshot[]>
```

**Tauri Events emitted:**
```typescript
// Emitted on every connector state change
'CONNECTOR_STATE_CHANGED': {
  connector_id: string
  state: ConnectorState
  account_email?: string
}

// Emitted when token is silently refreshed
'CONNECTOR_TOKEN_REFRESHED': {
  connector_id: string
  new_expiry: string
}
```

---

## 12. Connector Manifest — Internal Registry

Unlike Extensions, connectors are **built-in to Adham** — there is no `.mcpb` bundle to install. Each connector is defined by a static manifest registered in the app:

```typescript
// services/orchestrator/src/connector_tools/registry.py (generated from)
// packages/shared-types/src/connector-manifest.ts

export interface ConnectorManifest {
  id: string                           // e.g. "google"
  display_name: string                 // "Google Workspace"
  description: string
  icon_slug: string                    // Simple Icons ID e.g. "google"
  connector_type: 'oauth' | 'pat' | 'api_key'
  auth_provider_url: string            // OAuth: authorization endpoint
  token_url: string                    // OAuth: token endpoint
  revoke_url?: string                  // OAuth: revocation endpoint
  services?: ConnectorServiceManifest[] // For multi-service connectors (Google, Microsoft)
  tools: ConnectorToolManifest[]
  permission_classes: PermissionClass[]
  docs_url: string
  setup_guide_url?: string             // For connectors requiring app registration (Salesforce)
  tier: 1 | 2 | 3                      // Launch priority
}

export interface ConnectorServiceManifest {
  id: string                           // e.g. "google.gmail"
  display_name: string
  description: string
  scopes: string[]
  tools: string[]                      // Tool names from ConnectorToolManifest
}
```

---

## 13. Permission Model for Connectors

Connectors introduce a distinct permission class beyond the local permission classes defined in FEAT-002:

| Permission class | Connectors affected | Risk level |
|---|---|---|
| `reach_external_networks` | All connectors | `medium` — all remote calls |
| `read_external_data` | All read-only connectors | `medium` — reads cloud data |
| `write_external_data` | Gmail send, Drive write, Slack send, etc. | `high` — mutates user data |
| `use_stored_credentials` | All connectors (token retrieval) | `medium` |
| `send_communications` | Gmail send, Slack message, Twilio SMS | `high` — sends on user's behalf |
| `access_financial_data` | Stripe, Salesforce | `critical` |

The orchestrator checks connector permission grants before every tool invocation:
```python
# services/orchestrator/src/policy/connector_policy.py
async def check_connector_tool_permission(
    connector_id: str, tool_name: str, workspace_id: str
) -> PolicyDecision:
    tool = get_tool(connector_id, tool_name)
    grant = get_permission_grant(workspace_id, tool.permission_class)
    if not grant or grant.revoked:
        return PolicyDecision.DENY
    return PolicyDecision.ALLOW
```

---

## 14. Security Controls

| Control | Implementation |
|---|---|
| PKCE on all OAuth flows | `code_verifier` generated fresh per flow in Rust |
| State parameter CSRF check | Random state checked on callback receipt |
| System browser — no WebView auth | `open::that()` Rust crate — no embedded browser |
| Tokens never in React state | UI receives `ConnectorRecord` (no tokens), not `OAuthTokenBundle` |
| Tokens never in FastAPI memory at rest | Fetched from keychain per-request via Tauri reverse call |
| Token refresh before expiry | Background worker refreshes 10 min before expiry |
| OAuth revocation on disconnect | Rust POSTs to provider revocation endpoint |
| Read-only mode available | Scope downgrade: user can set connector to read-only scopes only |
| Per-tool permission check | Every tool invocation checked against `PermissionGrant` |
| Audit trail | All tool calls logged: connector, tool, workspace, timestamp, result_summary |
| `send_communications` requires high-risk approval | First time Gmail `send_email` is invoked → explicit user confirm (once per session) |
| Financial data connectors blocked unless explicitly granted | Stripe/Salesforce require `access_financial_data` grant with extra confirmation |
| Preview window excluded | `capabilities/preview-window.json` excludes all `connector_*` commands |

---

## 15. Error States and Recovery

| Error | Trigger | UI | Recovery |
|---|---|---|---|
| `OAUTH_CANCELLED` | User closed browser / cancelled | Modal: "Authorization cancelled" | Retry connect |
| `OAUTH_STATE_MISMATCH` | CSRF attack or stale callback | Hard error: "Authorization failed — state mismatch" | Retry connect |
| `OAUTH_CODE_EXCHANGE_FAILED` | Network error exchanging code | Error with details | Retry connect |
| `TOKEN_REFRESH_FAILED` | Refresh token revoked at provider | Card: `⚠ Token expired` + `[Reconnect]` | User re-connects (full OAuth again) |
| `TOKEN_SCOPE_REDUCED` | Provider revoked a previously granted scope | Card: `⚠ Scope changed` | `[Manage scopes]` → re-authorize |
| `CONNECTOR_API_ERROR` | Tool call returns 4xx/5xx | Inline task error with connector name | Retry, or check connector health |
| `CONNECTOR_RATE_LIMITED` | 429 from provider | Tool call queued, retry after `Retry-After` | Automatic retry with backoff |
| `CONNECTOR_UNREACHABLE` | Network down / provider outage | Card: `✕ Error` | Auto-retry on next tool call |
| `KEYCHAIN_ACCESS_DENIED` | OS keychain access denied | Banner: OS permission needed | Link to OS privacy settings |
| `INVALID_API_KEY` | API key rejected on test | Dialog: "Key not accepted" with provider link | Update key |

---

## 16. Phase 3 Delivery Checklist

### Rust (`crates/connector-bridge/`)
- [ ] Local HTTP callback server (random port, PKCE, state verification)
- [ ] System browser open via `open::that()` crate
- [ ] OAuth code → token exchange for all Tier 1 providers
- [ ] `OAuthTokenBundle` JSON encrypted in OS keychain
- [ ] Fixed-port callback for providers requiring exact redirect URI
- [ ] `connector_connect`, `connector_disconnect`, `connector_refresh_token`, `connector_is_connected`, `connector_list` Tauri commands
- [ ] `CONNECTOR_STATE_CHANGED` and `CONNECTOR_TOKEN_REFRESHED` events
- [ ] Token revocation request on disconnect (best-effort, not blocking)

### FastAPI (`services/orchestrator/src/`)
- [ ] `routers/connectors.py` — full CRUD + activate/deactivate endpoints
- [ ] `routers/oauth.py` — token refresh background worker (5-min interval)
- [ ] `connector_tools/google.py` — all 7 Google services, all tools
- [ ] `connector_tools/microsoft.py` — all 6 Microsoft services, all tools
- [ ] `connector_tools/github.py` — all 14 tools (OAuth + PAT)
- [ ] `connector_tools/notion.py` — all 9 tools
- [ ] `connector_tools/slack.py` — all 12 tools
- [ ] `connector_tools/linear.py` — all 8 tools
- [ ] `connector_tools/asana.py` — all 10 tools
- [ ] `connector_tools/atlassian.py` — Jira (9 tools) + Confluence (6 tools)
- [ ] `connector_tools/airtable.py` — 8 tools
- [ ] `connector_tools/hubspot.py` — 11 tools
- [ ] `connector_tools/figma.py` — 8 tools
- [ ] `connector_tools/dropbox.py` — 8 tools
- [ ] `connector_tools/perplexity.py` — 3 tools
- [ ] `connector_tools/brave_search.py` — 3 tools
- [ ] `connector_tools/exa.py` — 3 tools
- [ ] `connector_tools/tavily.py` — 3 tools
- [ ] `connector_tools/stripe.py` — 5 tools (read-only at launch)
- [ ] `policy/connector_policy.py` — per-tool permission check before invocation
- [ ] `tasks/token_refresh.py` — background refresh worker
- [ ] Tool catalog merge: connector tools + extension tools → single catalog

### UI (`apps/desktop/src/surfaces/settings/connectors/`)
- [ ] `ConnectorsView.tsx` — catalog grid + connected list, all status indicators
- [ ] `ConnectFlow.tsx` — scope selection, browser-open waiting, success states
- [ ] `ConnectFlow.tsx` — API key path (simple form + verify)
- [ ] `ConnectorDetailPane.tsx` — services, tools list, activity, token info, disconnect
- [ ] Incremental scope expansion (`[Add more services]`) via incremental OAuth consent
- [ ] `CONNECTOR_STATE_CHANGED` event listener updates all cards in real-time
- [ ] Token expired banner on card with `[Reconnect]` action
- [ ] Read-only mode toggle in detail pane
- [ ] Audit log view per connector

### Security Review (before Phase 3 exit)
- [ ] Confirm no OAuth tokens appear in `tauri-plugin-log` output
- [ ] Confirm Rust state parameter is validated on every OAuth callback
- [ ] Confirm `send_communications` class requires session-level confirmation
- [ ] Confirm all Tier 1 connector tools have `permission_class` declared
- [ ] Penetration test: CSRF via state parameter tampering
- [ ] Penetration test: Token exfiltration via crafted MCP tool response

---

## 17. Open Questions

| # | Question | Owner | Target |
|---|---|---|---|
| 1 | GitHub supports both OAuth and PAT. Should the connect UI default to OAuth (secure, scoped) or PAT (simpler, wider access)? PAT is preferred by many developers for automation. | Design + Security | Phase 3 kickoff |
| 2 | For Google, should Adham register as a "Desktop app" (public client, no secret) or use a server-side token exchange for better refresh token reliability? Google's Desktop app type sometimes gets shorter-lived refresh tokens. | Architecture | Phase 3 kickoff |
| 3 | Should Salesforce be in Phase 3 given it requires admin-created Connected App registration? This creates a support burden. Consider gating Salesforce behind an "Advanced connectors" toggle. | Product | Phase 3 kickoff |
| 4 | Slack requires Adham to be installed as a Slack App into the user's workspace. This means maintaining a published Slack App with Slack's review process. Is this acceptable for Phase 3, or defer to Phase 4? | Product | Phase 3 kickoff |
| 5 | The `send_communications` high-risk approval (first Gmail send, first Slack message) — should this be per-session, per-task, or a one-time permanent grant? Per-session is safest but may be annoying for heavy automation users. | Security + UX | Phase 3 kickoff |
| 6 | Should connector tools be available to ALL surfaces (Chat, Code, Design, Cowork) by default, or should some high-risk tools (send_email, post_message) require explicit opt-in per surface? | Architecture | Phase 3 design |
