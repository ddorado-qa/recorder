export class HoverTracker {
  private currentElement: HTMLElement | null = null;

  constructor() {
    window.addEventListener('mousemove', this.handleMouseMove.bind(this));
  }

  private handleMouseMove(event: MouseEvent) {
    this.currentElement = event.target as HTMLElement;
  }

  getCurrentElement(): HTMLElement | null {
    return this.currentElement;
  }
}

export class HotkeyManager {
  constructor(private onTrigger: () => void) {
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
  }

  private handleKeyDown(event: KeyboardEvent) {
    // Cmd+Shift+S (or Ctrl+Shift+S)
    if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key === 'S') {
      event.preventDefault();
      this.onTrigger();
    }
  }
}
