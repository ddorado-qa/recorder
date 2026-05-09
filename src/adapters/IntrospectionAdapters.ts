import { VueHint, RailsHint } from '../types';

export class VueIntrospectionAdapter {
  extract(element: HTMLElement): VueHint[] {
    const hints: VueHint[] = [];
    let current: any = element;

    while (current) {
      const vm = current.__vue__ || current.__vue_app__ || current._vnode?.context;
      if (vm) {
        hints.push({
          componentName: vm.$options?._componentTag || vm.$options?.name || 'AnonymousComponent',
          props: vm.$props ? { ...vm.$props } : undefined
        });
      }
      current = current.parentElement;
    }

    return hints;
  }
}

export class RailsIntrospectionAdapter {
  extract(element: HTMLElement): RailsHint[] {
    const hints: RailsHint[] = [];
    let current: HTMLElement | null = element;

    while (current) {
      const controller = current.getAttribute('data-controller');
      const action = current.getAttribute('data-action');
      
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
