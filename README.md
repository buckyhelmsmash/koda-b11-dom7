<img src="cup.svg" alt="Liquid Pouring" width="96" align="right" />

# Liquid Pouring

![preview](preview.gif)

> A small browser game about picking up and pouring liquids between containers, built to practice turning an algorithm into DOM manipulation

You walk into a kitchen. On the counter sit a cup of coffee, a glass of tea, and an empty bucket. You can carry one liquid at a time, and each container can hold only one. Click a container to pick up what's inside, click another to pour it in.

## Project structure

| File         | Purpose                                             |
| ------------ | --------------------------------------------------- |
| `index.html` | The three containers and the "You're Holding" label |
| `style.css`  | Layout, color palette, and the liquid fill classes  |
| `script.js`  | Game state and the pick-up / pour logic             |
| `cup.svg`    | Cup artwork                                         |
| `glass.svg`  | Glass artwork                                       |
| `bucket.svg` | Bucket artwork                                      |

## Building the game, step by step

The rest of this README is the story of how the game was built, in the order the pieces come together. Each step introduces one idea, and each idea builds on the previous one.

### Step 1: Setting the scene

Everything starts with three `<img>` elements and a label. Each container gets a `container` class for sizing and an `id` so JavaScript can find it later. Notice that the markup does _not_ say which liquid goes where; that job belongs to JavaScript, which will paint the scene on load.

```html
<main>
  <img src="cup.svg" alt="cup" class="container" id="cup" />
  <img src="bucket.svg" alt="bucket" class="container" id="bucket" />
  <img src="glass.svg" alt="glass" class="container" id="glass" />
</main>
<footer>
  <h1>You're Holding:</h1>
  <h1 id="hand">Nothing</h1>
</footer>
```

### Step 2: Painting the liquids

In `style.css`, each liquid is just a background color:

```css
.coffee {
  background-color: var(--dark);
}

.tea {
  background-color: var(--wood);
}
```

These two classes are the vocabulary the game will use to talk to the DOM. A container holding coffee should end up with the `coffee` class, a container holding tea gets `tea`, and an empty container gets neither. Who decides which class goes where is the next step.

### Step 3: Keeping the state in JavaScript

The game's state, which container holds what, and what the player is carrying, lives in plain JavaScript objects. Each container is an element paired with its current liquid, and the hand is a liquid with a label to update:

```js
const containers = [
  { element: document.getElementById("cup"), liquid: "coffee" },
  { element: document.getElementById("bucket"), liquid: null },
  { element: document.getElementById("glass"), liquid: "tea" },
];

const hand = { element: document.getElementById("hand"), liquid: null };
```

This is the central design decision of the project: **the objects are the source of truth, and the DOM is a view of them.** The starting position is declared once here, coffee in the cup, tea in the glass, empty bucket and empty hand. From now on, the game logic will only ever change these objects, and a separate function will be responsible for making the page match.

### Step 4: Reflecting state onto the page

`render()` is that function. It walks through every container and turns its `liquid` into the matching CSS class, using `classList.toggle(name, force)`, which adds the class when the second argument is `true` and removes it when it's `false`:

```js
function render() {
  for (const c of containers) {
    c.element.classList.toggle("coffee", c.liquid === "coffee");
    c.element.classList.toggle("tea", c.liquid === "tea");
  }
  hand.element.textContent = hand.liquid ?? "Nothing";
}
```

Because the `coffee` and `tea` classes carry the background colors from Step 2, this one function keeps the picture in sync with the state. It also updates the "You're Holding" label, falling back to `"Nothing"` when the hand is empty. Calling `render()` once at the bottom of the script paints the opening position, which is why the HTML in Step 1 didn't need any liquid classes.

### Step 5: Deciding what a click means

Every container gets the same click handler. Instead of attaching it three times, a loop walks the `containers` array and passes each container object directly into the handler through a closure, so the handler already knows which container was clicked without reading anything from the event:

```js
for (const c of containers) {
  c.element.addEventListener("click", () => handleClick(c));
}
```

`handleClick` then asks one question: is the hand empty? If it is, the click must mean "pick this up". If not, the player is carrying something, so the click must mean "pour it here". This two-way branch is the heart of the algorithm:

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

### Step 6: Picking a liquid up

When the hand is empty, the first thing to check is whether the clicked container has anything to take. An empty container produces an alert and an early `return`, so `render()` is never reached for a move that didn't happen. Otherwise the liquid is moved, not copied, from the container into the hand:

```js
if (!hand.liquid) {
  if (!container.liquid) {
    window.alert(`The ${container.element.id} is empty!!!`);
    return;
  }
  hand.liquid = container.liquid;
  container.liquid = null;
}
```

Two assignments, and the coffee has changed hands: the container is `null`, and `hand.liquid` holds its name.

### Step 7: Pouring it out

When the hand is full, the check is reversed: the target must be empty. A full container gets an alert that reports what it's currently holding, and again the function returns early. An empty container receives the liquid, and the hand is cleared:

```js
else {
  if (container.liquid) {
    window.alert(
      `The ${container.element.id}'s already full. It's holding ${container.liquid} right now ~`,
    );
    return;
  }
  container.liquid = hand.liquid;
  hand.liquid = null;
}
```

That's the full cycle. A liquid started as a string in one object, moved into `hand.liquid` when picked up, and landed in another container's `liquid` when poured out. The DOM was only touched once, at the end, by `render()`.

### The pattern behind the story

Zooming out, every click follows the same three beats:

1. **Decide** – branch on the hand's state and the clicked container's state
2. **Update the state** – move the liquid between plain JavaScript objects
3. **Render** – sync the DOM to the state with `classList.toggle` and `textContent`

The game logic in `handleClick` never touches the DOM directly. It reads and writes plain objects, which makes it easy to reason about and to extend: a new liquid is a new string and one more `classList.toggle` line in `render()`, a new container is one more entry in the array, and a rule change happens in exactly one place.

> [!NOTE]
> An earlier version of this project kept the state in the DOM itself, reading and toggling classes directly inside the click handlers. That works for a small page, but the state ends up split between the markup and a variable, and they can drift apart. Moving the state into objects with a single `render()` is what keeps this version easy to follow.
