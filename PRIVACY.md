# Aqua · Privacy Policy

_Last updated: 30 November 2026_

Aqua is a browser extension that helps you study on Moodle with AI. This policy explains what data it handles.

## What Aqua does not do

- It has no servers of its own.
- It does not collect analytics, tracking data or usage statistics.
- It does not sell or share your data with anyone.

## Data stored in your browser

- **Your Gemini API key** (and an optional backup key).
- **Your settings** (appearance, language, shortcuts, etc.).
- **PDF files you add** as reference notes.

This data is stored only on your device, using the browser's local storage. It is not sent to the developer. Uninstalling the extension removes it.

## Data sent to third parties

Only when you ask Aqua a question, it sends to the **Google Gemini API** (`generativelanguage.googleapis.com`), using your own API key:

- the question or text you chose,
- optionally, excerpts from your PDFs, a screenshot you pasted, or web links you added.

Aqua tries to redact common sensitive values (such as emails or ID numbers) before sending. Google processes this data under its own terms: https://ai.google.dev/gemini-api/terms

If you enable the optional **local AI** mode, requests go to a model running on your own computer (`localhost`) and never leave your device.

## Contact

Questions or problems: https://github.com/leg4sov/aqua-client/issues
