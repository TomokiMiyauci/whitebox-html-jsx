import { describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { reactive } from "@whitebox/core";
import { view } from "./decorator.ts";

describe("view", () => {
  it("renders the initial view after connected", () => {
    const {
      window: { customElements, document, HTMLElement },
    } = new JSDOM();

    @view(() => ({
      type: "div",
      attributes: {},
      properties: {},
      key: null,
      ref: null,
      children: [],
    }))
    class TestElement extends HTMLElement {}

    customElements.define("test-element", TestElement);

    const element = document.createElement("test-element");

    expect(element.hasChildNodes()).toBeFalse();

    document.body.append(element);

    expect(element.hasChildNodes()).toBeTrue();
    expect(element.firstChild?.nodeName).toBe("DIV");
  });

  it("renders the initial view before connectedCallback", () => {
    expect.assertions(2);

    const {
      window: { customElements, document, HTMLElement },
    } = new JSDOM();

    @view(() => ({
      type: "div",
      attributes: {},
      properties: {},
      key: null,
      ref: null,
      children: [],
    }))
    class TestElement extends HTMLElement {
      connectedCallback(): void {
        expect(this.firstChild?.nodeName).toBe("DIV");
      }
    }

    customElements.define("test-element", TestElement);

    const element = document.createElement("test-element");

    expect(element.hasChildNodes()).toBeFalse();

    document.body.append(element);
  });

  it("rerenders asynchronously when a signal changes", async () => {
    const {
      window: { customElements, document, HTMLElement },
    } = new JSDOM();

    @view((props) => props.value)
    class TestElement extends HTMLElement {
      @reactive accessor value = "initial";
    }

    customElements.define("test-element", TestElement);

    const element = document.createElement("test-element") as TestElement;

    document.body.append(element);

    expect(element.textContent).toBe("initial");

    element.value = "updated";

    expect(element.textContent).toBe("initial");

    await Promise.resolve();

    expect(element.textContent).toBe("updated");
  });

  it("stops rendering when disconnected", async () => {
    const {
      window: { customElements, document, HTMLElement },
    } = new JSDOM();

    @view((props) => props.value)
    class TestElement extends HTMLElement {
      @reactive accessor value = "initial";
    }

    customElements.define("test-element", TestElement);

    const element = document.createElement("test-element") as TestElement;

    document.body.append(element);
    element.remove();

    element.value = "updated";

    await Promise.resolve();

    expect(element.textContent).toBe("initial");
  });

  it("restarts rendering when reconnected", () => {
    const {
      window: { customElements, document, HTMLElement },
    } = new JSDOM();

    @view((props) => props.value)
    class TestElement extends HTMLElement {
      @reactive accessor value = "initial";
    }

    customElements.define("test-element", TestElement);

    const element = document.createElement("test-element") as TestElement;

    expect(element.textContent).toBe("");

    document.body.append(element);

    expect(element.textContent).toBe("initial");

    element.remove();

    expect(element.textContent).toBe("initial");

    element.value = "updated";

    expect(element.textContent).toBe("initial");

    document.body.append(element);

    expect(element.textContent).toBe("updated");
  });

  it("does not render pending updates when disconnected", async () => {
    const {
      window: { customElements, document, HTMLElement },
    } = new JSDOM();

    @view((props) => props.value)
    class TestElement extends HTMLElement {
      @reactive accessor value = "initial";
    }

    customElements.define("test-element", TestElement);

    const element = document.createElement("test-element") as TestElement;

    document.body.append(element);

    element.value = "updated";
    element.remove();

    await Promise.resolve();

    expect(element.textContent).toBe("initial");
  });

  it("does not duplicate the view when reconnected multiple times", () => {
    const {
      window: { customElements, document, HTMLElement },
    } = new JSDOM();

    @view(() => "content")
    class TestElement extends HTMLElement {}

    customElements.define("test-element", TestElement);

    const element = document.createElement("test-element") as TestElement;

    document.body.append(element);
    element.remove();
    document.body.append(element);
    element.remove();
    document.body.append(element);

    expect(element.textContent).toBe("content");
    expect(element.childNodes).toHaveLength(1);
  });

  it("renders each instance independently", async () => {
    const {
      window: { customElements, document, HTMLElement },
    } = new JSDOM();

    @view((props) => props.value)
    class TestElement extends HTMLElement {
      @reactive accessor value = "initial";
    }

    customElements.define("test-element", TestElement);

    const first = document.createElement("test-element") as TestElement;
    const second = document.createElement("test-element") as TestElement;

    document.body.append(first, second);

    first.value = "updated";

    await Promise.resolve();

    expect(first.textContent).toBe("updated");
    expect(second.textContent).toBe("initial");
  });
});
