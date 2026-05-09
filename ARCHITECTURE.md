# Semantic DOM Recorder - Architecture Proposal

## 1. Executive Summary
The Semantic DOM Recorder is a production-grade instrumentation engine designed to capture high-fidelity semantic UI snapshots from complex web applications (Rails, Vue, Carbon Design). Unlike traditional recorders, it focuses on **intent** and **semantic boundaries** rather than raw HTML or brittle CSS selectors.

## 2. Core Architecture
The system follows a modular, plugin-based architecture:

- **Core Module**: Orchestrates the capture process.
- **Detector Module**: Implements the `BoundaryResolver` and `SemanticRules`.
- **Adapter Module**: Provides framework-specific introspection (Vue, Rails).
- **Cleaner Module**: A functional pipeline to strip noise while preserving semantic integrity.
- **Snapshot Builder**: Generates the final structured JSON AST.

## 3. Module Breakdown

### HoverTracker & HotkeyManager
- **HoverTracker**: Maintains a reference to the `target` element under the mouse using `mousemove` listeners.
- **HotkeyManager**: Listens for `Cmd+Shift+S` to trigger the snapshot without interfering with normal UI interaction.

### SemanticBoundaryResolver
Uses a prioritized rule engine to traverse the DOM tree upwards. It identifies the "most meaningful" ancestor (e.g., a Modal takes precedence over a Form, which takes precedence over a Card).

### DOMCleaner Pipeline
1. **Clone**: Operates on a detached DOM clone to avoid side effects.
2. **Prune**: Removes `<script>`, `<style>`, `<svg>`, and comments.
3. **Strip**: Removes framework-specific attributes (`v-if`, `data-v-*`, `ng-*`) and inline styles.
4. **Preserve**: Keeps `role`, `aria-*`, `data-testid`, and semantic tags.
5. **Serialize**: Converts the cleaned DOM into a structured JSON representation for easy AST manipulation.

### Introspection Adapters
- **Vue**: Accesses `__vue__` or `__vue_app__` instances to extract component names and props.
- **Rails**: Scans for `data-controller`, `data-action`, and HAML-generated patterns.

## 4. Semantic Rule Engine
Rules are defined with priorities:
- **Priority 1**: Overlays, Modals, Wizards, Drawers.
- **Priority 2**: Forms, Tables, Grids, Tabs.
- **Priority 3**: Sections, Cards, Layout containers.

## 5. Future Evolution (v1 - v3)
- **v1**: Add `InteractionInferenceEngine` to suggest locators and actions.
- **v2**: Generate **Screenplay Pattern** abstractions (Tasks, Questions).
- **v3**: Add `MutationObserver` to track state transitions and build a **Component State Graph**.

## 6. Performance Considerations
- The recorder is "passive" until the hotkey is pressed.
- DOM cloning and cleaning are performed only on the identified subtree, not the entire page.
- Introspection is limited to the current hover context and its ancestors.

## 7. DevTools & Extension Strategy
- **Bookmarklet MVP**: The current v0 can be bundled and injected via a bookmarklet.
- **Chrome Extension**: The next step is to wrap this in a DevTools panel to allow persistent storage and side-by-side snapshot viewing.
