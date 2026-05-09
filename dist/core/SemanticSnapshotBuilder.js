import { DOMCleaner } from '../cleaners/DOMCleaner';
import { VueIntrospectionAdapter, RailsIntrospectionAdapter } from '../adapters/IntrospectionAdapters';
export class SemanticSnapshotBuilder {
    boundaryResolver;
    domCleaner;
    vueAdapter;
    railsAdapter;
    constructor(boundaryResolver) {
        this.boundaryResolver = boundaryResolver;
        this.domCleaner = new DOMCleaner();
        this.vueAdapter = new VueIntrospectionAdapter();
        this.railsAdapter = new RailsIntrospectionAdapter();
    }
    build(hoveredElement) {
        const { root, type } = this.boundaryResolver.resolve(hoveredElement);
        return {
            route: window.location.pathname,
            timestamp: new Date().toISOString(),
            hoveredElement: this.mapElement(hoveredElement),
            semanticRoot: this.mapElement(root),
            semanticType: type,
            ancestors: this.getAncestors(hoveredElement, root),
            interactiveElements: this.findInteractiveElements(root),
            labels: this.extractLabels(root),
            cleanedDom: this.domCleaner.clean(root),
            locatorCandidates: this.generateLocators(hoveredElement),
            vueHints: this.vueAdapter.extract(hoveredElement),
            railsHints: this.railsAdapter.extract(hoveredElement),
        };
    }
    mapElement(el) {
        return {
            tagName: el.tagName.toLowerCase(),
            role: el.getAttribute('role') || undefined,
            ariaLabel: el.getAttribute('aria-label') || undefined,
            id: el.id || undefined,
            classes: Array.from(el.classList),
            attributes: this.getAttributes(el),
            innerText: el.innerText.substring(0, 100), // Limit text length
        };
    }
    getAttributes(el) {
        const attrs = {};
        for (const attr of Array.from(el.attributes)) {
            if (!['style', 'class'].includes(attr.name)) {
                attrs[attr.name] = attr.value;
            }
        }
        return attrs;
    }
    getAncestors(start, stopAt) {
        const ancestors = [];
        let current = start.parentElement;
        while (current && current !== stopAt && current !== document.body) {
            ancestors.push(this.mapElement(current));
            current = current.parentElement;
        }
        return ancestors;
    }
    findInteractiveElements(root) {
        const selectors = 'button, input, select, textarea, a, [role="button"], [role="link"]';
        const elements = Array.from(root.querySelectorAll(selectors));
        return elements.map(el => this.mapElement(el));
    }
    extractLabels(root) {
        const labels = Array.from(root.querySelectorAll('label'));
        return labels.map(l => l.innerText.trim()).filter(Boolean);
    }
    generateLocators(el) {
        const candidates = [];
        // TIER 1: Test IDs
        const testId = el.getAttribute('data-testid') || el.getAttribute('data-qa') || el.getAttribute('data-cy');
        if (testId) {
            candidates.push({ type: 'testid', value: testId, score: 100 });
        }
        // TIER 2: Role and Label
        const role = el.getAttribute('role');
        const ariaLabel = el.getAttribute('aria-label');
        if (role && ariaLabel) {
            candidates.push({ type: 'role', value: `${role}[aria-label="${ariaLabel}"]`, score: 90 });
        }
        else if (ariaLabel) {
            candidates.push({ type: 'label', value: ariaLabel, score: 85 });
        }
        // TIER 2: Name
        const name = el.getAttribute('name');
        if (name) {
            candidates.push({ type: 'name', value: name, score: 80 });
        }
        // TIER 3: Visible Text (if short)
        const text = el.innerText.trim();
        if (text && text.length < 50) {
            candidates.push({ type: 'text', value: text, score: 70 });
        }
        return candidates;
    }
}
