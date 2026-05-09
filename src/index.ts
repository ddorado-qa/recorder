import { HoverTracker, HotkeyManager } from './core/InteractionManagers';
import { SemanticSnapshotBuilder } from './core/SemanticSnapshotBuilder';
import { BoundaryResolver, SEMANTIC_RULES } from './detectors/BoundaryResolver';

class SemanticDOMRecorder {
  private hoverTracker: HoverTracker;
  private hotkeyManager: HotkeyManager;
  private snapshotBuilder: SemanticSnapshotBuilder;

  constructor() {
    this.hoverTracker = new HoverTracker();
    this.snapshotBuilder = new SemanticSnapshotBuilder(new BoundaryResolver(SEMANTIC_RULES));
    this.hotkeyManager = new HotkeyManager(this.takeSnapshot.bind(this));
    
    console.log('Semantic DOM Recorder v0 initialized. Hover over an element and press Cmd+Shift+S (Mac) or Ctrl+Shift+S (Windows/Linux) to take a snapshot.');
  }

  private takeSnapshot() {
    const el = this.hoverTracker.getCurrentElement();
    if (!el) {
      console.warn('No element hovered.');
      return;
    }

    try {
      const snapshot = this.snapshotBuilder.build(el);
      console.log('Semantic Snapshot Generated:', snapshot);
      
      // In a real browser extension, we might send this to a backend or save it.
      // For the MVP, we'll just log it and maybe offer to download.
      this.downloadJson(snapshot, `snapshot-${snapshot.semanticType}-${Date.now()}.json`);
    } catch (error) {
      console.error('Failed to generate semantic snapshot:', error);
    }
  }

  private downloadJson(data: any, filename: string) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

// Start the recorder
(window as any).semanticRecorder = new SemanticDOMRecorder();
