<img src="cup.svg" alt="Liquid Pouring" width="96" align="right" />

# Liquid Pouring

![preview](preview.gif)

> A small browser game about picking up and pouring liquids between containers, built to practice turning an algorithm into DOM manipulation with jQuery

This is a learning project. The game logic is the same in every version; what changes is the tool used to touch the page. The current implementation uses **jQuery**, ported from an earlier vanilla DOM version, so the story below doubles as a side-by-side comparison of the two approaches.

## Project structure

| File               | Purpose                                             |
| ------------------ | --------------------------------------------------- |
| `index.html`       | Loads jQuery, the containers, and the hand label    |
| `style.css`        | Layout, color palette, and the liquid fill classes  |
| `script-jquery.js` | Current implementation: game logic with jQuery      |
| `script.js`        | Earlier implementation: same logic with vanilla DOM |
| `cup.svg`          | Cup artwork                                         |
| `glass.svg`        | Glass artwork                                       |
| `bucket.svg`       | Bucket artwork                                      |
| `preview.gif`      | The game in action                                  |

## Building the game, step by step

The rest of this README is the story of how the game was built, in the order the pieces come together. Each step introduces one idea, and each idea builds on the previous one.

### Step 1: Setting the scene

Everything starts with three `<img>` elements and a label. Each container gets a `container` class for sizing and an `id` so the script can find it later. The markup carries the starting classes (`coffee` on the cup, `tea` on the glass), and the script re-applies them from state on load, so the page looks right immediately and stays right afterwards.

```html
<main>
  <img src="cup.svg" alt="cup" class="container coffee" id="cup" />
  <img src="bucket.svg" alt="bucket" class="container" id="bucket" />
  <img src="glass.svg" alt="glass" class="container tea" id="glass" />
</main>
<footer>
  <h1>You're Holding:</h1>
  <h1 id="hand">Nothing</h1>
</footer>
```

### Step 2: Bringing in jQuery

The vanilla version needed no libraries. This version pulls jQuery from a CDN in the `<head>`, with an `integrity` hash so the browser can verify the file it downloads, and loads the game script at the end of `<body>` with `defer`:

```html
<script
  src="https://code.jquery.com/jquery-4.1.0.min.js"
  integrity="sha256-hjRvPkFLO1JGZFMXGrzdpG6TlsHDyjp4PQeqLWRcMzk="
  crossorigin="anonymous"
></script>

<!-- ... containers and footer ... -->

<script type="text/javascript" src="script-jquery.js" defer></script>
```

From here on, every DOM operation goes through jQuery's `$()` instead of the browser's native APIs.

### Step 3: Painting the liquids

In `style.css`, each liquid is just a background color:

```css
.coffee {
  background-color: var(--dark);
}

.tea {
  background-color: var(--wood);
}
```

These two classes are the vocabulary the game uses to talk to the page, and they are the one part jQuery does not change. A container holding coffee should end up with the `coffee` class, a container holding tea gets `tea`, and an empty container gets neither. Who decides which class goes where is the next step.

### Step 4: Keeping the state in JavaScript

The game's state, which container holds what, and what the player is carrying, lives in plain JavaScript objects. This design carried over unchanged from the vanilla version: **the objects are the source of truth, and the page is a view of them.** The only difference is how each element is grabbed, `$()` instead of `getElementById`:

```js
const containers = [
  { element: $("#cup"), liquid: "coffee" },
  { element: $("#bucket"), liquid: null },
  { element: $("#glass"), liquid: "tea" },
];

const hand = { element: $("#hand"), liquid: null };
```

Each `element` is now a jQuery object wrapping the DOM node, which is what lets the later steps call jQuery methods on it directly. The starting position is declared once here: coffee in the cup, tea in the glass, empty bucket and empty hand.

### Step 5: Reflecting state onto the page

`render()` walks through every container and turns its `liquid` into the matching CSS class. jQuery's `toggleClass(name, force)` mirrors the native `classList.toggle`: it adds the class when the second argument is `true` and removes it when it's `false`. The hand label is updated with `.text()` instead of assigning `textContent`:

```js
function render() {
  for (const c of containers) {
    c.element.toggleClass("coffee", c.liquid === "coffee");
    c.element.toggleClass("tea", c.liquid === "tea");
  }

  hand.element.text(hand.liquid ?? "Nothing");
}
```

Because the `coffee` and `tea` classes carry the background colors from Step 3, this one function keeps the picture in sync with the state, falling back to `"Nothing"` when the hand is empty. Calling `render()` once at the bottom of the script paints the opening position.

### Step 6: Deciding what a click means

Every container gets the same click handler. A loop walks the `containers` array and attaches the handler with jQuery's `.on("click", ...)`, passing each container object through a closure so the handler already knows which container was clicked:

```js
for (const c of containers) {
  c.element.on("click", () => handleClick(c));
}
```

`handleClick` then asks one question: is the hand empty? If it is, the click must mean "pick this up". If not, the player is carrying something, so the click must mean "pour it here". This two-way branch is the heart of the algorithm, and it is identical to the vanilla version:

```js
function handleClick(container) {
  if (!hand.liquid) {
    // hand is empty: pick up
  } else {
    // hand is full: pour out
  }
  render();
}
```

Whatever happens, the function ends by calling `render()`, so the page is refreshed after every move.

### Step 7: Picking a liquid up

When the hand is empty, the first thing to check is whether the clicked container has anything to take. An empty container produces an alert and an early `return`, so `render()` is never reached for a move that didn't happen. The container's name comes from `.attr("id")`, the jQuery way to read an attribute. Otherwise the liquid is moved, not copied, from the container into the hand:

```js
if (!hand.liquid) {
  if (!container.liquid) {
    window.alert(`The ${container.element.attr("id")} is empty!!!`);
    return;
  }
  hand.liquid = container.liquid;
  container.liquid = null;
}
```

Two assignments, and the coffee has changed hands: the container is `null`, and `hand.liquid` holds its name.

### Step 8: Pouring it out

When the hand is full, the check is reversed: the target must be empty. A full container gets an alert that reports what it's currently holding, and again the function returns early. An empty container receives the liquid, and the hand is cleared:

```js
else {
  if (container.liquid) {
    window.alert(
      `The ${container.element.attr("id")}'s already full. It's holding ${container.liquid} right now ~`,
    );
    return;
  }
  container.liquid = hand.liquid;
  hand.liquid = null;
}
```

That's the full cycle. A liquid started as a string in one object, moved into `hand.liquid` when picked up, and landed in another container's `liquid` when poured out. The page was only touched once, at the end, by `render()`.

### The pattern behind the story

Zooming out, every click follows the same three beats:

1. **Decide** – branch on the hand's state and the clicked container's state
2. **Update the state** – move the liquid between plain JavaScript objects
3. **Render** – sync the page to the state with `toggleClass` and `text`

The game logic in `handleClick` never touches the page directly. It reads and writes plain objects, which is why porting from vanilla DOM to jQuery changed so little: only the calls that touch the page were swapped.

| Vanilla DOM                    | jQuery                 |
| ------------------------------ | ---------------------- |
| `document.getElementById(id)`  | `$(selector)`          |
| `classList.toggle(name, f)`    | `toggleClass(name, f)` |
| `el.textContent = value`       | `el.text(value)`       |
| `addEventListener("click", …)` | `.on("click", …)`      |
| `el.id`                        | `el.attr("id")`        |

> [!NOTE]
> Both implementations are kept in the repo: `script.js` is the vanilla DOM version and `script-jquery.js` is the jQuery port. `index.html` loads the jQuery one. Comparing them side by side is the point of the exercise: the algorithm is constant, only the DOM tooling changes.
