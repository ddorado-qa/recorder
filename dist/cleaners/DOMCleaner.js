export class DOMCleaner {
    static NOISY_ATTRIBUTES = [
        'style',
        'onclick',
        'onmouseover',
        'onmouseout',
        'onmousedown',
        'onmouseup',
        'onkeydown',
        'onkeyup',
        'onkeypress',
        // Vue/Angular/React noise
        /^v-/,
        /^data-v-/,
        /^ng-/,
        /^_v-/,
        // Random IDs (usually contain numbers and letters mixed in a way that looks like hash)
        // This is tricky, but we can target specific patterns if known
    ];
    static NOISY_TAGS = ['SCRIPT', 'STYLE', 'SVG', 'NOSCRIPT', 'TEMPLATE'];
    clean(element) {
        const clone = element.cloneNode(true);
        this.processNode(clone);
        return this.serialize(clone);
    }
    processNode(node) {
        if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node;
            // Remove noisy tags
            if (DOMCleaner.NOISY_TAGS.includes(el.tagName)) {
                el.remove();
                return;
            }
            // Remove noisy attributes
            const attrs = Array.from(el.attributes);
            for (const attr of attrs) {
                if (this.isNoisyAttribute(attr.name)) {
                    el.removeAttribute(attr.name);
                }
            }
            // Recursively process children
            Array.from(el.childNodes).forEach(child => this.processNode(child));
        }
        else if (node.nodeType === Node.COMMENT_NODE) {
            node.parentNode?.removeChild(node);
        }
    }
    isNoisyAttribute(name) {
        return DOMCleaner.NOISY_ATTRIBUTES.some(pattern => {
            if (typeof pattern === 'string') {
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
            obj.attributes[attr.name] = attr.value;
        }
        for (const child of Array.from(el.childNodes)) {
            if (child.nodeType === Node.ELEMENT_NODE) {
                obj.children.push(this.serialize(child));
            }
            else if (child.nodeType === Node.TEXT_NODE) {
                const text = child.textContent?.trim();
                if (text) {
                    obj.children.push({ type: 'text', value: text });
                }
            }
        }
        return obj;
    }
}
