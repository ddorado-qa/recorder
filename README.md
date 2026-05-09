# Semantic DOM Recorder v0

A production-grade UI instrumentation engine designed to capture high-fidelity semantic snapshots from complex enterprise web applications (Rails, Vue, Carbon Design).

## 🚀 Fast Guide

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Build the Recorder
Compile the TypeScript source into a browser-ready format:
```bash
npm run build
```

### 3. Usage (The Bookmarklet Way)
To use the recorder in your browser immediately, you can inject the built code.

1. Create a new bookmark in your browser.
2. Set the URL to the following (once you have bundled your `dist/index.js` or simply copy-paste the raw JS):
```javascript
javascript:(function(){ /* Paste the content of dist/index.js here */ })();
```
3. **Alternatively**, for development, paste the content of `dist/index.js` directly into the Browser Console.

### 4. Taking a Snapshot
1. **Hover** your mouse over any UI element.
2. **Trigger**: Press `Cmd + Shift + S` (Mac) or `Ctrl + Shift + S` (Windows/Linux).
3. **Result**: The recorder will:
   - Resolve the semantic boundary (e.g., finding the parent Modal or Form).
   - Clean the DOM subtree (removing framework noise).
   - Log a structured **Semantic JSON** to the console.
   - Automatically **Download** the `.json` snapshot file.

## 🛠 Features
- **Semantic Boundary Detection**: Automatically climbs the DOM to find the most relevant container (Modal > Wizard > Form > Card).
- **Vue Introspection**: Extracts component names and props from runtime internals.
- **Rails/Stimulus Hints**: Detects `data-controller` and `data-action` attributes.
- **Surgical Cleaning**: Strips `v-if`, `style`, scripts, and auto-generated IDs to ensure snapshot stability.
- **Locator Ranking**: Automatically suggests locators prioritized by `data-testid` > `role` > `aria-label` > `text`.

## 📁 Project Structure
- `/src/detectors`: Semantic rules for Carbon, Rails, and Vue.
- `/src/cleaners`: Logic for stripping DOM noise.
- `/src/adapters`: Framework-specific introspection logic.
- `ARCHITECTURE.md`: Deep dive into the system design.

## ⏩ What's Next?
Check `EVOLUTION.md` for plans on:
- **v1**: Inferred Playwright actions and assertions.
- **v2**: Automatic **Screenplay Pattern** (Tasks/Questions) generation.
- **v3**: State transition tracking via MutationObservers.
