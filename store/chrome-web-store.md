# Aqua · Textos para Chrome Web Store

Paquete a subir: `dist/aqua-chrome.zip` (se genera con `npm run pack:chrome`).

---

## 1. Ficha de la tienda (Store listing)

**Nombre:** Aqua

**Categoría:** Educación
**Idioma principal:** Español (añade Inglés como segundo idioma con los textos de abajo)

### Descripción corta (máx. 132 caracteres)

ES:
> Panel de estudio con IA para Moodle: resuelve dudas sobre preguntas, textos y tus apuntes en PDF usando Gemini.

EN:
> AI study panel for Moodle: get help with questions, selected text and your own PDF notes using Gemini.

### Descripción larga

ES:
```
Aqua es un panel ligero que te acompaña mientras estudias en Moodle.

Ábrelo con un atajo de teclado cuando lo necesites y pregúntale por la pregunta que tienes delante o por cualquier texto que selecciones. Aqua te responde con la IA de Google Gemini usando tu propia clave gratuita de Google AI Studio.

Qué puedes hacer:
• Consultar preguntas de Moodle y textos seleccionados.
• Pegar una captura para preguntas con formatos especiales.
• Añadir tus propios PDF como apuntes de referencia (se guardan solo en tu navegador).
• Añadir enlaces web como referencia.
• Modo Auto opcional (desactivado por defecto): marca la respuesta sugerida de una pregunta cada vez que pulsas una tecla. Nunca envía el cuestionario.
• Usar una IA local en tu propio ordenador, sin internet (opcional).
• Personalizar el panel: colores, tamaño, transparencia y posición.
• Atajos de teclado y ajuste de brillo de la página.
• Interfaz en español e inglés.

Privacidad:
Aqua no tiene servidores propios ni recoge estadísticas. Solo envía a Google Gemini lo que tú le pides consultar, con tu propia clave. La clave y los PDF se quedan en tu navegador.

Úsala de forma responsable: respeta las normas de tu centro y de tu profesorado sobre el uso de IA.
```

EN:
```
Aqua is a lightweight panel that helps you while you study on Moodle.

Open it with a keyboard shortcut whenever you need it and ask about the question in front of you or any text you select. Aqua answers using Google Gemini with your own free Google AI Studio key.

What you can do:
• Ask about Moodle questions and selected text.
• Paste a screenshot for unusual question types.
• Add your own PDFs as reference notes (stored only in your browser).
• Add web links as references.
• Optional Auto mode (off by default): ticks the suggested answer of one question per key press. It never submits the quiz.
• Use a local AI on your own computer, offline (optional).
• Customise the panel: colours, size, opacity and position.
• Keyboard shortcuts and page brightness control.
• English and Spanish interface.

Privacy:
Aqua has no servers of its own and collects no analytics. It only sends to Google Gemini what you ask it to, using your own key. Your key and PDFs stay in your browser.

Use it responsibly: follow your school's and instructors' rules on AI use.
```

### Imágenes que necesitas

- Icono 128×128: `icons/icon128.png` (ya lo tienes).
- Mínimo 1 captura de 1280×800 (o 640×400). Recomendado 3: el panel abierto sobre Moodle, los Ajustes y el popup.
- Opcional: imagen promocional pequeña de 440×280.

---

## 2. Pestaña «Privacidad» (Privacy practices)

### Single purpose (propósito único)

```
Aqua is an on-demand AI study panel for Moodle. It lets the user ask an AI model (Google Gemini with the user's own API key, or an optional local model) about the Moodle question or text they choose, optionally using their own PDF notes and links as reference.
```

### Justificación de permisos

**activeTab**
```
Used to open the study panel only on the tab where the user activates it (toolbar button or keyboard shortcut). The extension does not run on pages until the user asks for it.
```

**scripting**
```
Used to inject the panel and its scripts into the current Moodle tab when the user activates it, and to apply the optional page-brightness setting from the popup.
```

**storage**
```
Stores the user's settings, their own Gemini API key and the optional PDF notes locally in the browser. Session storage keeps temporary state. Nothing is synced to any developer server.
```

**Host permission: https://generativelanguage.googleapis.com/***
```
This is the Google Gemini API. The extension sends the question or text the user chose (plus optional PDF excerpts, screenshot or links) to get the AI answer, using the user's own API key.
```

**Optional host permissions: http://localhost/*, http://127.0.0.1/***
```
Optional. Only requested if the user enables the local AI mode, to talk to an AI model running on the user's own computer.
```

### ¿Usas código remoto?

**No.** Todo el código va dentro del paquete (pdf.js incluido).

### Datos que recoge (marca estas casillas)

- [x] **Authentication information** — la clave de API de Gemini del usuario (guardada solo en local).
- [x] **Website content** — el texto de la pregunta o selección que el usuario envía a Gemini.

Todo lo demás, sin marcar.

### Certificaciones (marca las tres)

- [x] I do not sell or transfer user data to third parties, outside of the approved use cases
- [x] I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- [x] I do not use or transfer user data to determine creditworthiness or for lending purposes

### URL de la política de privacidad

```
https://github.com/leg4sov/aqua-client/blob/main/PRIVACY.md
```
(Solo funciona si el repo es público. Si es privado, publica `PRIVACY.md` en GitHub Pages o en un Gist público.)

---

## 3. Pestaña «Distribución»

- Visibilidad: **Pública** (o «No listada» si solo quieres compartir el enlace).
- Precio: gratis.
- Regiones: todas.

## 4. Nota para el revisor (Test instructions)

```
No account is needed. To test: open any Moodle quiz or demo page (e.g. https://school.moodledemo.net), press Alt+Shift+Z or click the toolbar icon, then open Settings and paste a free Gemini API key from https://aistudio.google.com/apikey. Select a question or some text and ask.
```
