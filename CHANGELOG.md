# Changelog

## 0.18.5

- **Long answers no longer die while waiting:** browsers stop an idle extension background after about 30 seconds, even with a request in progress. Aqua now keeps it awake until the answer arrives (Gemini and local AI).
- **More time for slow requests:** long answers, images and web links wait at least 60 seconds. Other requests keep the timeout set in Settings.
- **One automatic retry** after a temporary Gemini failure (server, network, timeout, or an empty, cut or malformed answer). Quota and key errors are not retried. A retry can use a second API request.
- **Higher output limit** (8,192 tokens) and low thinking level on Gemini 3+ models other than Flash-Lite, so internal reasoning is less likely to use up the answer.
- **Redaction:** `user@host` in SSH, SCP, rsync, Git, SQL and Apache lines is no longer mistaken for an email address, definitions such as "token: smallest unit" keep their text, and sizes in bytes are not taken for phone numbers.
- README rewritten; the full documentation is now in `docs/GUIDE.md` and the version history in this file.

## 0.18.4

- **Typed-gap (cloze) questions:** the hidden accessibility label Moodle puts before each box ("Respuesta") is no longer read as part of the statement, so the AI gets the clean sentence.
- **Reference search:** the `[CAMPO n]` / `[HUECO n]` markers no longer count as search words, so they stop pulling unrelated passages from your PDFs.
- **Fill mode prompt:** it now says the text can be a multi-word keyword or command (e.g. `SET ROLE`) and to use the exact term from your notes when they are provided.

## 0.18.3

- **New icon:** a blue-cyan droplet with transparent background, in all sizes (16/32/48/128 PNG and an SVG).

## 0.18.2

- **Auto scroll setting** (Settings → Shortcuts/Auto): when off, Auto no longer scrolls the page to the next question after answering one. On by default (previous behaviour).
- **Auto on/off in the popup's quick settings** (click the droplet in the popup). Changes made there or in Settings apply immediately to an open panel.

## 0.18.1

- **Quick PDF switch in the panel:** a small `pdf` button in the panel header turns the PDF references on/off without opening Settings (underlined = on). It changes only that one option, applies to the current and next questions, and is blocked while the password lock is active.
- **Local AI + Auto:** the Auto answer types (dropdowns, ordering, typed gaps) now use temperature 0.1 on local models too.

## 0.18.0

- **Configurable Auto trigger** (Settings → Shortcuts/Auto): click the field and press any single key (no Ctrl/Alt), F1–F12 or Insert, or press the **middle mouse button (wheel click)**. Default is still `+`. The wheel click only acts on empty page areas (never on links, buttons, text fields or Aqua's own panel) and blocks the browser's own middle-click action there; the Linux paste-on-middle-click only applies to text fields, which are skipped. Test it in real Firefox: it is only covered by simulated events.

## 0.17.2

- **Matching questions** (dropdowns whose first option "Choose..." has value `0`, as in real Moodle) are now detected and filled by Auto. Before, Aqua treated that placeholder as a real option.
- **Ordering questions:** the list is found even if it is outside `.answer` or in a different wrapper; the hidden field is matched more tolerantly.

## 0.17.1 (and 0.17.0)

- **Auto now also fills essay (development) questions** with a short answer (only in empty fields) **and orders "put in order" questions** (lists of bars/boxes, top to bottom or as the statement says). **Short-answer, numerical and typed-gap (cloze) questions are filled too**, one per press, only in empty boxes (a numeric box gets just the number). Ordering is done once per question, by reordering the list and its hidden field; it follows Moodle's ordering-plugin structure, so check it on your real quiz.
- **Practice quiz** (`testkit/cuestionario-practica-aqua.html`): two new draggable ordering questions (13 and 14).
- **Settings tidied:** the order is now API key, Model + Local AI (one tab), Documents + Web references (one tab), Shortcuts/Auto, Appearance, Language, Privacy. Same options and look.

## 0.16.0

- **Web links are safer:** links to internal networks/hosts (`.local`, `.corp`, 100.64.x…) or with secrets in the URL (`access_token`, `sesskey`…) are rejected. If the model answers badly while web tools are on, Aqua retries once without them (the panel says so) instead of failing. A quota/timeout error with links on now hints to reduce links or turn them off.
- **Ultra-small size:** when Auto is on it shows only a tiny `auto: on` tag.
- **Settings reordered** (same options, same look): language, key, model, local AI, docs, web, shortcuts/Auto, appearance, privacy; in Appearance, size/side/background come first.

## 0.15.0

- **Auto mode goes strictly in page order**, from the first unanswered question down (it no longer jumps to the one after your last answer and then back to the top).
- **Backup API key (optional):** in **Settings → API key** you can add a second key. If the main key runs out of its limit (quota) or is rejected, Aqua tries the backup automatically, keeps using it for about 10 minutes before trying the main one again, and tells you in the panel when the backup answered. Other errors (server, network, timeout) do not switch keys. **Google applies the limits per project, not per key:** a second key from the same project shares the quota and does not help; use a key from another project or a paid one, and check Google's terms before creating several free accounts or projects just to bypass the limits. Both keys are stored locally, like the main one.

## 0.14.0

- **Auto mode now also fills dropdown questions** (matching, and gaps filled from a list). Aqua numbers the dropdowns, asks the model for one option per gap and selects it only in gaps that are still empty. Text-box questions (short answer, numerical, essay, typed gaps) are still left for you.

## 0.13.0

- **Auto mode (optional, off by default):** turn it on in **Settings → Keyboard shortcuts**. With the panel open, pressing **+** (outside text fields) asks the model about the next unanswered multiple-choice question and ticks the suggested option. See [Auto mode](docs/GUIDE.md#auto-mode-optional).

## 0.12.0

- **Access password (once per browser session):** the settings page, the quick-settings menu in the popup and the panel's controls stay locked until the password is typed. Typing it in any of them unlocks the others. Closing the browser or reloading the extension locks it again. The brightness slider and hiding the panel are never locked.
- Version bump for a new upload; no change in permissions. The manifest has no maximum Firefox version, so it keeps loading on newer releases (Firefox 160 at the time of writing).

## 0.11.0 (v11)

- **Local AI mode (offline, optional):** answer with a model on your own computer (llama.cpp + Qwen3.5 4B) instead of Gemini. Switch with **Alt+Shift+Q**; a tiny "Local" / "Online" text confirms the change without opening the panel.
- **New `local-ai/` folder:** scripts to download the AI once and start it on Windows or Linux, visible or hidden, even from a USB drive and with no internet.
- New **Local AI** tab in the settings (server address, model, timeout, localhost permission, connection test).
- The API key field now says *Paste your own Gemini key here*; no key is included in the project.
- README rewritten with installation steps for any operating system.
