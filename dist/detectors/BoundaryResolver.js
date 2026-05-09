export const SEMANTIC_RULES = [
    // LEVEL 1: Critical UI Containers
    {
        name: 'Modal/Dialog',
        priority: 1,
        match: (el) => {
            if (el.getAttribute('role') === 'dialog' ||
                el.getAttribute('aria-modal') === 'true' ||
                el.classList.contains('bx--modal') ||
                el.classList.contains('modal') ||
                el.hasAttribute('data-modal')) {
                return 'modal';
            }
            return null;
        },
    },
    {
        name: 'Wizard',
        priority: 1,
        match: (el) => {
            if (el.hasAttribute('data-wizard') || el.classList.contains('bx--progress-indicator')) {
                return 'wizard';
            }
            return null;
        },
    },
    // LEVEL 2: Functional Containers
    {
        name: 'Form',
        priority: 2,
        match: (el) => {
            if (el.tagName === 'FORM' || el.getAttribute('role') === 'form') {
                return 'form';
            }
            return null;
        },
    },
    {
        name: 'Table/Grid',
        priority: 2,
        match: (el) => {
            if (el.tagName === 'TABLE' ||
                el.getAttribute('role') === 'grid' ||
                el.classList.contains('bx--data-table')) {
                return 'table';
            }
            return null;
        },
    },
    // Add more rules for tabs, accordion, etc.
];
export class BoundaryResolver {
    rules;
    constructor(rules) {
        this.rules = rules;
    }
    resolve(element) {
        let current = element;
        // Sort rules by priority (lowest number = highest priority)
        const sortedRules = [...this.rules].sort((a, b) => a.priority - b.priority);
        while (current) {
            for (const rule of sortedRules) {
                const type = rule.match(current);
                if (type) {
                    return { root: current, type };
                }
            }
            current = current.parentElement;
        }
        return { root: document.body, type: 'unknown' };
    }
}
