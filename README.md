<img src="cup.svg" alt="Liquid Pouring" width="96" align="right" />

# Liquid Pouring

> A small browser game about picking up and pouring liquids between containers

You walk into a kitchen. On the counter sit a cup of coffee, a glass of tea, and an empty bucket. You can carry one liquid at a time, and each container can hold only one. Click a container to pick up what's inside, click another to pour it in.

Built with plain HTML, CSS, and JavaScript. No build step, no dependencies.

## How to play

1. Click a container that holds a liquid to pick it up. The container empties, and the footer shows what you're holding.
2. Click an empty container to pour the liquid into it.
3. Clicking an already full container, or trying to pick up a second liquid while your hand is occupied, shows an alert explaining the problem.

## Getting started

Open `index.html` in a browser, or serve the folder with any static file server:

```bash
npx serve .
```

## Project structure

| File         | Purpose                                             |
| ------------ | --------------------------------------------------- |
| `index.html` | The three containers and the "You're Holding" label |
| `style.css`  | Layout, color palette, and the liquid fill classes  |
| `script.js`  | Game state and the pick-up / pour logic             |
| `cup.svg`    | Cup artwork                                         |
| `glass.svg`  | Glass artwork                                       |
| `bucket.svg` | Bucket artwork                                      |

## How it works

The rest of this README follows a single click through the game, from the moment the page loads to the moment a liquid lands in a new container.

### Setting the scene

Everything starts with three `<img>` elements and a label. The initial state of the game is written directly into the HTML: the cup carries the class `coffee`, the glass carries `tea`, and the bucket carries neither, so it starts empty.

```html
<main>
  <img src="cup.svg" alt="cup" class="glass coffee" id="cup" />
  <img src="bucket.svg" alt="bucket" class="glass" id="bucket" />
  <img src="glass.svg" alt="glass" class="glass tea" id="glass" />
</main>
<footer>
  <h1>You're Holding:</h1>
  <h1 id="hand">Nothing</h1>
</footer>
```

The shared `glass` class only handles size and the pointer cursor. Which liquid a container holds is a _separate_ class, `coffee` or `tea`, and that class is the entire source of truth for the game's state.

### Painting the liquids

In `style.css`, each liquid is just a background color:

```css
.coffee {
  background-color: var(--dark);
}

.tea {
  background-color: var(--wood);
}
```

Because a container "has coffee" exactly when it has the class `coffee`, and that same class paints the dark color, the visual and the logic cannot disagree. Emptying a container is removing a class; filling it is adding one.

### Modeling the player

On load, `script.js` grabs each container and pairs it with the liquid it starts with. The player's hand is modeled the same way, except it has no container, only a label to update:

```js
const cup = {
  element: document.getElementById("cup"),
  liquid: "coffee",
};

const hand = {
  element: document.getElementById("hand"),
  liquid: undefined, // nothing picked up yet
};
```

`hand.liquid` being `undefined` is the game's way of saying "your hands are empty". Every decision branches on that one value.

### Deciding what a click means

Every container gets the same click handler. When the player clicks, the first question is simply: is the hand empty? If it is, the click must mean "pick this up". If not, the player is carrying something, so the click must mean "pour it here".

```js
cup.element.addEventListener("click", (e) => {
  if (!hand.liquid) {
    getLiquid(e);
  } else {
    dropLiquid(e);
  }
});
```

The same handler is attached to `glass.element` and `bucket.element`. From here the story splits in two.

### Picking a liquid up

`getLiquid` runs when the hand is empty. It looks at the clicked container's class list to see what's inside:

```js
const classList = e.currentTarget.classList;
const containerName = e.currentTarget.id;

if (classList.contains("coffee")) {
  hand.liquid = "coffee";
  classList.toggle("coffee", false);
} else if (classList.contains("tea")) {
  hand.liquid = "tea";
  classList.toggle("tea", false);
} else {
  window.alert(`The ${containerName} is empty!!!`);
}
```

Notice the two-step move: the liquid is copied into `hand.liquid`, then removed from the container with `classList.toggle(..., false)`. The coffee doesn't disappear; it changes hands. The footer is then updated so the player can see what they're carrying:

```js
hand.element.textContent = hand.liquid;
```

If the container had neither class, there was nothing to take, and the player is told so.

### Pouring it out

`dropLiquid` runs when the hand is full. Before pouring, it checks the same class list to make sure the target has room:

```js
if (classList.contains("coffee") || classList.contains("tea")) {
  window.alert(`The ${containerName}'s already full`);
} else {
  classList.toggle(hand.liquid);
  hand.liquid = undefined;
}
```

The whole pour is a single line: `classList.toggle(hand.liquid)` adds the held liquid's class to the container, which both records the state and paints the color in one move. Then `hand.liquid` is cleared, and the footer resets:

```js
hand.element.textContent = hand.liquid ?? "Nothing";
```

And that's the full cycle. A liquid started as a class on an element, moved into a variable when picked up, and became a class on a different element when poured out.

> [!NOTE]
> Since the state lives entirely in the DOM's class lists and a single `hand.liquid` variable, there is no separate state object to keep in sync. If something looks wrong on screen, the class list is the first place to look.
