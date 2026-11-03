import { act } from '@testing-library/react';

export class MockIntersectionObserver {
  static instances = [];

  constructor(callback, options) {
    this.callback = callback;
    this.options = options;
    this.elements = new Set();
    MockIntersectionObserver.instances.push(this);
  }

  observe(el) {
    this.elements.add(el);
  }

  unobserve(el) {
    this.elements.delete(el);
  }

  disconnect() {
    this.elements.clear();
  }

  takeRecords() {
    return [];
  }
}

export class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

export function intersect(el, isIntersecting = true) {
  act(() => {
    for (const observer of MockIntersectionObserver.instances) {
      if (observer.elements.has(el)) {
        observer.callback([{ target: el, isIntersecting, intersectionRatio: isIntersecting ? 1 : 0 }], observer);
      }
    }
  });
}
