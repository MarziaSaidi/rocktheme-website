# Case-study interaction and usability verification

Reviewed November 22, 2026. Existing reel template, project media and source descriptions retained.

## Current usability pass

- Quill desktop, 1280 × 720: jumped to Errors using the persistent section selector; confirmed heading focus and a direct primary action from the story to its annotated screenshot.
- Quill phone, 390 × 844: verified readable 16px summaries/bullets, touch-sized actions, complete annotation inspector, internal scroll for shorter windows and a sticky close control.
- Tested pointer selection, Previous/Next bounds, progress announcement text, hide/show pointers, Zoom/Fit, Escape dismissal and trigger-focus restoration.
- Forma desktop: verified Before/After state switching, stable evidence-column layout, View changes returning to the revision and focus moving to the After selector.
- Resized Quill across the horizontal/vertical breakpoint: preserved Errors at approximately y=120 on phone and the original #d4d8b4 color after fixing anchor mapping and color initialization.
- Native video controls and media loading were verified during the earlier implementation pass.

## Checks

Changed reel files pass ESLint and TypeScript; content validation and the production build pass. Existing whole-repository lint failures in prototype/harness scripts remain outside this work. Real touch hardware and screen-reader speech were not tested.

## Files

- `quill-annotations-desktop.jpg`: earlier implementation preview.
- `quill-reading-desktop.jpg`: final usability pass, story with direct evidence access and section navigation.
- `quill-inspector-mobile.jpg`: final usability pass, phone inspector with smaller pointers and one selected explanation.

## AI-app selector research and navigation-only revision — November 23, 2026

Official references: Claude's model-menu help, ChatGPT's model-picker documentation and Perplexity's September 21 effort-mode announcement. Directly inspected Perplexity's published UI screenshot. Replaced only the native section select with a current-value trigger and custom contents popover; existing details and action buttons are unchanged.

Verified light and dark palettes, desktop 1280 × 720 and phone 390 × 844, current selection, arrow-key navigation, Enter, heading focus, Escape focus restoration and outside dismissal. Lint for changed files, type check, content validation and production build pass.

- `ai-style-contents-mobile.jpg`: final dark-theme phone menu.
- `ai-style-contents-desktop.jpg`: final dark-theme desktop menu.
