# Future Evolution & Edge Cases

## V1: Inferred Actions & Assertions
- **Action Inference**: If an element is a `button` within a `form`, infer a `submit` action. If it's an `input`, infer a `type` action.
- **Assertion Inference**: If an element is visible and has text, infer a `toBeVisible` and `toHaveText` assertion.

## V2: Screenplay Pattern Generation
- **Target**: Generate TypeScript classes that implement the Screenplay Pattern.
- **Tasks**: Group interactive elements into logical tasks (e.g., `FillUserForm`).
- **Questions**: Generate questions to verify state (e.g., `UserEmail.value()`).

## V3: Advanced Introspection
- **State Graph**: Use `MutationObserver` to record the sequence of DOM changes. Map these changes to Vue state transitions if possible.
- **Event Graph**: Capture not just the final state, but the series of interactions that led there.

## Edge Cases
- **Detached DOM Trees**: Carbon Design modals sometimes render at the end of `<body>`. The `BoundaryResolver` handles this by prioritizing semantic attributes over strict DOM hierarchy when possible.
- **Shadow DOM**: Currently, the recorder handles the Light DOM. Future versions will need to traverse `shadowRoot` if custom components use it.
- **Dynamic IDs**: The `DOMCleaner` strips attributes that look like auto-generated hashes (e.g., `_v-12345`).
- **Visibility**: Elements might be in the DOM but hidden. The `SnapshotBuilder` should check `getComputedStyle(el).display !== 'none'`.

## Performance
- The cleaning pipeline is the most expensive part. It is optimized by:
  - Working on a clone.
  - Pruning the tree early (removing `<svg>`, etc.).
  - Avoiding deep recursion on very large subtrees by setting a depth limit if necessary.
