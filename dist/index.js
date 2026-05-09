"use strict";

(() => {
  // =========================
  // Utils
  // =========================

  const SENSITIVE_ATTR_PATTERNS = [
    /token/i,
    /secret/i,
    /password/i,
    /authorization/i,
    /cookie/i,
    /session/i,
    /jwt/i,
    /key/i
  ];

  const SENSITIVE_INPUT_TYPES = [
    "password",
    "hidden"
  ];

  function isSensitiveAttribute(name) {
    return SENSITIVE_ATTR_PATTERNS.some((r) => r.test(name));
  }

  function safeText(value, max = 100) {
    return (value || "").trim().substring(0, max);
  }

  function safeInnerText(el, max = 100) {
    try {
      return safeText(el?.innerText || el?.textContent || "", max);
    } catch {
      return "";
    }
  }

  function downloadJson(data, filename) {
    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
  }

  // =========================
  // Hover Tracker
  // =========================

  class HoverTracker {
    constructor() {
      this.currentElement = null;

      window.addEventListener(
        "mousemove",
        this.handleMouseMove.bind(this),
        true
      );
    }

    handleMouseMove(event) {
      this.currentElement = event.target;
    }

    getCurrentElement() {
      return this.currentElement;
    }
  }

  // =========================
  // Hotkey Manager
  // =========================

  class HotkeyManager {
    constructor(onTrigger) {
      this.onTrigger = onTrigger;

      window.addEventListener(
        "keydown",
        this.handleKeyDown.bind(this),
        true
      );
    }

    handleKeyDown(event) {
      const isHotkey =
        (event.metaKey || event.ctrlKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === "s";

      if (!isHotkey) return;

      event.preventDefault();
      event.stopPropagation();

      this.onTrigger();
    }
  }

  // =========================
  // Boundary Rules
  // =========================

  const SEMANTIC_RULES = [
    {
      name: "Modal/Dialog",
      priority: 1,
      match(el) {
        if (
          el.getAttribute("role") === "dialog" ||
          el.getAttribute("aria-modal") === "true" ||
          el.classList.contains("modal") ||
          el.classList.contains("bx--modal") ||
          el.hasAttribute("data-modal")
        ) {
          return "modal";
        }

        return null;
      }
    },

    {
      name: "Wizard",
      priority: 1,
      match(el) {
        if (
          el.hasAttribute("data-wizard") ||
          el.classList.contains("bx--progress-indicator")
        ) {
          return "wizard";
        }

        return null;
      }
    },

    {
      name: "Form",
      priority: 2,
      match(el) {
        if (
          el.tagName === "FORM" ||
          el.getAttribute("role") === "form"
        ) {
          return "form";
        }

        return null;
      }
    },

    {
      name: "Table/Grid",
      priority: 2,
      match(el) {
        if (
          el.tagName === "TABLE" ||
          el.getAttribute("role") === "grid" ||
          el.classList.contains("bx--data-table")
        ) {
          return "table";
        }

        return null;
      }
    }
  ];

  // =========================
  // Boundary Resolver
  // =========================

  class BoundaryResolver {
    constructor(rules) {
      this.rules = rules;
    }

    resolve(element) {
      let current = element;

      const sortedRules = [...this.rules]
        .sort((a, b) => a.priority - b.priority);

      while (current) {
        for (const rule of sortedRules) {
          try {
            const type = rule.match(current);

            if (type) {
              return {
                root: current,
                type
              };
            }
          } catch (err) {
            console.warn("Boundary rule failed:", err);
          }
        }

        current = current.parentElement;
      }

      return {
        root: document.body,
        type: "unknown"
      };
    }
  }

  // =========================
  // DOM Cleaner
  // =========================

  class DOMCleaner {
    static NOISY_ATTRIBUTES = [
      "style",
      "onclick",
      "onmouseover",
      "onmouseout",
      "onmousedown",
      "onmouseup",
      "onkeydown",
      "onkeyup",
      "onkeypress",

      /^v-/,
      /^data-v-/,
      /^ng-/,
      /^_v-/
    ];

    static NOISY_TAGS = [
      "SCRIPT",
      "STYLE",
      "SVG",
      "NOSCRIPT",
      "TEMPLATE"
    ];

    clean(element) {
      const clone = element.cloneNode(true);

      this.processNode(clone);

      return this.serialize(clone);
    }

    processNode(node) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node;

        if (DOMCleaner.NOISY_TAGS.includes(el.tagName)) {
          el.remove();
          return;
        }

        // redact sensitive inputs
        if (
          el instanceof HTMLInputElement &&
          SENSITIVE_INPUT_TYPES.includes(el.type)
        ) {
          el.value = "[REDACTED]";
        }

        const attrs = Array.from(el.attributes);

        for (const attr of attrs) {
          if (
            this.isNoisyAttribute(attr.name) ||
            isSensitiveAttribute(attr.name)
          ) {
            el.removeAttribute(attr.name);
          }
        }

        Array.from(el.childNodes)
          .forEach((child) => this.processNode(child));
      }

      else if (node.nodeType === Node.COMMENT_NODE) {
        node.parentNode?.removeChild(node);
      }
    }

    isNoisyAttribute(name) {
      return DOMCleaner.NOISY_ATTRIBUTES.some((pattern) => {
        if (typeof pattern === "string") {
          return pattern === name;
        }

        return pattern.test(name);
      });
    }

    serialize(el) {
      const obj = {
        tagName: el.tagName.toLowerCase(),
        attributes: {},
        children: []
      };

      for (const attr of Array.from(el.attributes)) {
        if (isSensitiveAttribute(attr.name)) continue;

        obj.attributes[attr.name] = attr.value;
      }

      for (const child of Array.from(el.childNodes)) {
        if (child.nodeType === Node.ELEMENT_NODE) {
          obj.children.push(this.serialize(child));
        }

        else if (child.nodeType === Node.TEXT_NODE) {
          const text = safeText(child.textContent);

          if (text) {
            obj.children.push({
              type: "text",
              value: text
            });
          }
        }
      }

      return obj;
    }
  }

  // =========================
  // Vue Adapter
  // =========================

  class VueIntrospectionAdapter {
    extract(element) {
      const hints = [];

      let current = element;

      while (current) {
        try {
          const vm =
            current.__vue__ ||
            current.__vue_app__ ||
            current._vnode?.component?.proxy ||
            current._vnode?.context;

          if (vm) {
            hints.push({
              componentName:
                vm.$options?._componentTag ||
                vm.$options?.name ||
                vm.type?.name ||
                "AnonymousComponent",

              props: vm.$props
                ? this.safeProps(vm.$props)
                : undefined
            });
          }
        } catch (err) {
          console.warn("Vue introspection failed:", err);
        }

        current = current.parentElement;
      }

      return hints;
    }

    safeProps(props) {
      try {
        return JSON.parse(JSON.stringify(props));
      } catch {
        return undefined;
      }
    }
  }

  // =========================
  // Rails Adapter
  // =========================

  class RailsIntrospectionAdapter {
    extract(element) {
      const hints = [];

      let current = element;

      while (current) {
        const controller =
          current.getAttribute("data-controller");

        const action =
          current.getAttribute("data-action");

        if (controller || action) {
          hints.push({
            controller: controller || undefined,
            action: action || undefined
          });
        }

        current = current.parentElement;
      }

      return hints;
    }
  }

  // =========================
  // Snapshot Builder
  // =========================

  class SemanticSnapshotBuilder {
    constructor(boundaryResolver) {
      this.boundaryResolver = boundaryResolver;

      this.domCleaner = new DOMCleaner();
      this.vueAdapter = new VueIntrospectionAdapter();
      this.railsAdapter = new RailsIntrospectionAdapter();
    }

    build(hoveredElement) {
      const { root, type } =
        this.boundaryResolver.resolve(hoveredElement);

      return {
        route: window.location.pathname,

        url: window.location.href,

        title: document.title,

        timestamp: new Date().toISOString(),

        semanticType: type,

        hoveredElement:
          this.mapElement(hoveredElement),

        semanticRoot:
          this.mapElement(root),

        ancestors:
          this.getAncestors(
            hoveredElement,
            root
          ),

        interactiveElements:
          this.findInteractiveElements(root),

        labels:
          this.extractLabels(root),

        cleanedDom:
          this.domCleaner.clean(root),

        locatorCandidates:
          this.generateLocators(hoveredElement),

        vueHints:
          this.vueAdapter.extract(hoveredElement),

        railsHints:
          this.railsAdapter.extract(hoveredElement)
      };
    }

    mapElement(el) {
      return {
        tagName: el.tagName?.toLowerCase(),

        role:
          el.getAttribute?.("role") || undefined,

        ariaLabel:
          el.getAttribute?.("aria-label") || undefined,

        id:
          el.id || undefined,

        classes:
          Array.from(el.classList || []),

        attributes:
          this.getAttributes(el),

        innerText:
          safeInnerText(el, 100)
      };
    }

    getAttributes(el) {
      const attrs = {};

      for (const attr of Array.from(el.attributes || [])) {
        if (
          ["style", "class"].includes(attr.name)
        ) {
          continue;
        }

        if (isSensitiveAttribute(attr.name)) {
          continue;
        }

        attrs[attr.name] = attr.value;
      }

      return attrs;
    }

    getAncestors(start, stopAt) {
      const ancestors = [];

      let current = start.parentElement;

      while (
        current &&
        current !== stopAt &&
        current !== document.body
      ) {
        ancestors.push(this.mapElement(current));

        current = current.parentElement;
      }

      return ancestors;
    }

    findInteractiveElements(root) {
      const selectors = `
        button,
        input,
        select,
        textarea,
        a,
        [role="button"],
        [role="link"]
      `;

      const elements =
        Array.from(root.querySelectorAll(selectors));

      return elements.map((el) =>
        this.mapElement(el)
      );
    }

    extractLabels(root) {
      return Array
        .from(root.querySelectorAll("label"))
        .map((l) => safeInnerText(l))
        .filter(Boolean);
    }

    generateLocators(el) {
      const candidates = [];

      const testId =
        el.getAttribute("data-testid") ||
        el.getAttribute("data-qa") ||
        el.getAttribute("data-cy");

      if (testId) {
        candidates.push({
          type: "testid",
          value: testId,
          score: 100
        });
      }

      const role =
        el.getAttribute("role");

      const ariaLabel =
        el.getAttribute("aria-label");

      if (role && ariaLabel) {
        candidates.push({
          type: "role",
          value:
            `${role}[aria-label="${ariaLabel}"]`,
          score: 90
        });
      }

      else if (ariaLabel) {
        candidates.push({
          type: "label",
          value: ariaLabel,
          score: 85
        });
      }

      const name =
        el.getAttribute("name");

      if (name) {
        candidates.push({
          type: "name",
          value: name,
          score: 80
        });
      }

      const text =
        safeInnerText(el, 50);

      if (text && text.length < 50) {
        candidates.push({
          type: "text",
          value: text,
          score: 70
        });
      }

      return candidates;
    }
  }

  // =========================
  // Main Recorder
  // =========================

  class SemanticDOMRecorder {
    constructor() {
      this.hoverTracker =
        new HoverTracker();

      this.snapshotBuilder =
        new SemanticSnapshotBuilder(
          new BoundaryResolver(
            SEMANTIC_RULES
          )
        );

      this.hotkeyManager =
        new HotkeyManager(
          this.takeSnapshot.bind(this)
        );

      console.log(
        "%cSemantic DOM Recorder v1 initialized",
        "color:#00c853;font-weight:bold;"
      );

      console.log(
        "Hover any element and press Ctrl/Cmd + Shift + S"
      );
    }

    takeSnapshot() {
      const el =
        this.hoverTracker.getCurrentElement();

      if (!el) {
        console.warn(
          "No hovered element found."
        );

        return;
      }

      try {
        const snapshot =
          this.snapshotBuilder.build(el);

        console.log(
          "Semantic Snapshot Generated:",
          snapshot
        );

        downloadJson(
          snapshot,
          `snapshot-${snapshot.semanticType}-${Date.now()}.json`
        );
      }

      catch (error) {
        console.error(
          "Snapshot generation failed:",
          error
        );
      }
    }
  }

  // =========================
  // Bootstrap
  // =========================

  window.semanticRecorder =
    new SemanticDOMRecorder();

})();