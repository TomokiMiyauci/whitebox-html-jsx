import { Effect, Scheduler } from "./effect.ts";
import { MicrotaskScheduler } from "./scheduler.ts";
import { Renderer, type Child } from "@miyauci/html-jsx";

/**
 * Represents one or more children.
 */
export type Children = Child | Child[];

/**
 * Lifecycle callbacks supported by a custom element.
 */
export interface CustomElementCallbacks {
  /** Invoked each time the custom element is connected to the document. */
  connectedCallback?(): void;

  /** Invoked each time the custom element is disconnected from the document. */
  disconnectedCallback?(): void;
}

/**
 * Defines the view for a custom element.
 *
 * The rendering function receives the custom element instance as props
 * and returns the children to render.
 *
 * @param fn A function that returns the view for the custom element.
 * @returns A class decorator that registers the view.
 */
export function view<
  T extends new (...args: any[]) => Element & CustomElementCallbacks,
>(fn: (props: InstanceType<T>) => Children): (constructor: T) => T {
  return (constructor) => {
    return class extends constructor {
      readonly #schedular: Scheduler = new MicrotaskScheduler();
      #effect?: Effect;
      #renderer?: Renderer;

      override connectedCallback(): void {
        if (this.#effect) {
          super.connectedCallback?.();

          return;
        }

        const host = this.shadowRoot ?? this;
        const renderer = (this.#renderer ??= new Renderer(host));

        const action = (): void => {
          const node = fn(this as InstanceType<T>);

          renderer.render(node);
        };

        const effect = Effect.start(action, this.#schedular);

        this.#effect = effect;

        super.connectedCallback?.();
      }

      override disconnectedCallback(): void {
        this.#effect?.stop();
        this.#effect = undefined;

        super.disconnectedCallback?.();
      }
    };
  };
}
