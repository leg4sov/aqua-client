<div align="center">

<img src="icons/icon128.png" width="96" alt="Aqua icon: a blue water droplet">

# Aqua

**An AI study panel for Moodle, powered by your own Gemini key or by a local model.**

[![Firefox Add-ons](https://img.shields.io/amo/v/aqua-client?label=Firefox%20Add-ons&logo=firefoxbrowser&logoColor=white&color=FF7139)](https://addons.mozilla.org/en-US/firefox/addon/aqua-client/)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-64748b)
[![License: MIT](https://img.shields.io/badge/License-MIT-0891b2)](LICENSE)

### [🦊 Install Aqua for Firefox](https://addons.mozilla.org/en-US/firefox/addon/aqua-client/)

[Quick start](#quick-start) · [Features](#features) · [Privacy](#privacy) · [Full guide](docs/GUIDE.md) · [Changelog](CHANGELOG.md)

<br>

<img src="docs/panel.png" width="720" alt="Aqua panel open in the corner of the bundled practice quiz">

</div>

## Quick start

1. **Install** Aqua from [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/aqua-client/) (Firefox 140 or newer).
2. **Get a key** in [Google AI Studio](https://aistudio.google.com/apikey) and save it in Aqua's settings.
3. **Open a Moodle page** and press `Alt` + `Shift` + `Z`.
4. Choose **Questions**, or select some text and choose **Selection**. Then click **Ask**.

> [!NOTE]
> The Firefox build asks for an access password once per browser session. If you do not have it, [build Aqua yourself](docs/GUIDE.md#installation) and [set your own or turn it off](docs/GUIDE.md#access-password-optional).

For Chrome or Chromium, build it from source and load `dist/chrome`; see [Development](#development).

## Features

| | |
|---|---|
| 💬 **Questions and text** | Reads Moodle questions, or any text you select |
| ✍️ **Three answer modes** | Quiz (option letters), Text (short or long) and Image (a pasted screenshot) |
| 📄 **Your PDF notes** | Searches them on your computer and sends only the relevant excerpts |
| 🔗 **Web references** | Up to 5 links for Gemini to read first |
| 💻 **Local AI** | Works offline with llama.cpp, Ollama, llamafile or LM Studio |
| 🎨 **Adjustable panel** | Size, colours, opacity and position |
| ⌨️ **Auto mode** | Off by default. Fills in one suggested answer per key press; never submits the quiz |
| 🌍 **Two languages** | English and Spanish |

PDFs, web references and local AI are optional and off by default. The [full guide](docs/GUIDE.md) explains each one.

### Shortcuts

| Action | Default |
|---|---|
| Open the panel | `Alt` + `Shift` + `Z` |
| Hide it and cancel the request | `Alt` + `Shift` + `X` |
| Move it left / right | `Ctrl` + `Alt` + `,` / `.` |
| Switch between Gemini and local AI (Firefox) | `Alt` + `Shift` + `Q` |

## Use it responsibly

Aqua is for revision, practice quizzes and study material. **Do not use it in graded tests or exams where AI help is not allowed.** The model can be wrong, so check its answers.

## Privacy

- **No servers and no analytics.** Your key, settings and PDFs stay in your browser. The key is stored unencrypted.
- **Only what you ask about is sent to Google:** the question or text, plus any PDF excerpts, screenshot or links you add.
- **Common personal data is redacted** before sending, but redaction can miss things. Check **Sent text** first.
- **With local AI, nothing leaves your computer.**

See the [privacy policy](PRIVACY.md) and the [security details](docs/GUIDE.md#privacy--security).

## Something not working?

| Problem | Try this |
|---|---|
| The panel does not open | Use **Open panel** in the toolbar popup, and check for shortcut conflicts |
| Gemini takes too long | Aqua retries once by itself. If it still fails, remove web links or raise the timeout in settings |
| Rate limit (429) | Wait, and check your limits in [Google AI Studio](https://aistudio.google.com/rate-limit) |
| Local AI does not connect | Start the server first and allow access to `localhost` in settings |

More in [Troubleshooting](docs/GUIDE.md#troubleshooting) and [Known limitations](docs/GUIDE.md#known-limitations).

## Development

You need Node.js 20 or newer.

```bash
git clone https://github.com/leg4sov/aqua-client.git
cd aqua-client
npm install
npm test
npm run build          # dist/firefox and dist/chrome
npm run start:firefox  # opens Firefox with Aqua loaded
```

Found a bug? [Open an issue](https://github.com/leg4sov/aqua-client/issues) with your browser version and the steps to reproduce it. Never include API keys or private Moodle content.

## License

[MIT](LICENSE). The bundled pdf.js keeps its [Apache 2.0 license](vendor/pdfjs/LICENSE).
