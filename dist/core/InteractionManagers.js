export class HoverTracker {
    currentElement = null;
    constructor() {
        window.addEventListener('mousemove', this.handleMouseMove.bind(this));
    }
    handleMouseMove(event) {
        this.currentElement = event.target;
    }
    getCurrentElement() {
        return this.currentElement;
    }
}
export class HotkeyManager {
    onTrigger;
    constructor(onTrigger) {
        this.onTrigger = onTrigger;
        window.addEventListener('keydown', this.handleKeyDown.bind(this));
    }
    handleKeyDown(event) {
        // Cmd+Shift+S (or Ctrl+Shift+S)
        if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key === 'S') {
            event.preventDefault();
            this.onTrigger();
        }
    }
}
