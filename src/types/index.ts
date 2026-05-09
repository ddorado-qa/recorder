export type SemanticType =
  | 'modal'
  | 'dialog'
  | 'wizard'
  | 'drawer'
  | 'sidepanel'
  | 'popover'
  | 'overlay'
  | 'form'
  | 'table'
  | 'data-grid'
  | 'tabs'
  | 'accordion'
  | 'section'
  | 'card'
  | 'panel'
  | 'layout-container'
  | 'unknown';

export interface SemanticElement {
  tagName: string;
  role?: string;
  ariaLabel?: string;
  id?: string;
  classes?: string[];
  attributes: Record<string, string>;
  innerText?: string;
  xpath?: string;
  cssSelector?: string;
}

export interface LocatorCandidate {
  type: 'testid' | 'qa' | 'cy' | 'role' | 'label' | 'name' | 'id' | 'text' | 'css' | 'xpath';
  value: string;
  score: number;
}

export interface VueHint {
  componentName: string;
  props?: Record<string, any>;
  isFunctional?: boolean;
}

export interface RailsHint {
  controller?: string;
  action?: string;
  resource?: string;
}

export interface SemanticSnapshot {
  route: string;
  timestamp: string;
  hoveredElement: SemanticElement;
  semanticRoot: SemanticElement;
  semanticType: SemanticType;
  ancestors: SemanticElement[];
  interactiveElements: SemanticElement[];
  labels: string[];
  cleanedDom: any; // Structured representation of the cleaned subtree
  locatorCandidates: LocatorCandidate[];
  vueHints: VueHint[];
  railsHints: RailsHint[];
}

export interface SemanticRule {
  name: string;
  priority: number;
  match: (element: HTMLElement) => SemanticType | null;
}
