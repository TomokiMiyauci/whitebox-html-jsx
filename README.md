# whitebox-html-jsx

[Whitebox](https://github.com/TomokiMiyauci/whitebox) integration for html-jsx.

## Install

```bash
npx jsr add @whitebox/html-jsx @miyauci/html-jsx
```

## Usage

Configure JSX in tsconfig.json:

```jsonc
// tsconfig.json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@miyauci/html-jsx",
  },
}
```

Then define a custom element with `view`:

```tsx
import { view } from "@whitebox/html-jsx";
import { customElement, reactive } from "@whitebox/core";

@customElement("search-box")
@view(({ el, query, handleInput }) => (
  <label>
    Search
    <input
      type="search"
      placeholder="Enter a search term"
      $:ref={el}
      $value={query}
      $oninput={handleInput}
    />
    <output>{query}</output>
  </label>
))
class SearchBox extends HTMLElement {
  @reactive accessor query = "";

  el = document.createElement("input");

  handleInput = (event: InputEvent): void => {
    this.query = (event.currentTarget as HTMLInputElement).value;
  };

  connectedCallback(): void {
    this.el.focus();
  }
}
```

The `view` decorator registers the rendering function as a side effect. When a signal read during rendering is updated, the renderer is scheduled to run asynchronously and update the DOM.

The initial view is rendered before `connectedCallback` is called, so the DOM is ready for access in the callback.

## License

[MIT](LICENSE)
