const containers = [
  { element: document.getElementById("cup"), liquid: "coffee" },
  { element: document.getElementById("bucket"), liquid: null },
  { element: document.getElementById("glass"), liquid: "tea" },
];

const hand = { element: document.getElementById("hand"), liquid: null };

function render() {
  for (const c of containers) {
    c.element.classList.toggle("coffee", c.liquid === "coffee");
    c.element.classList.toggle("tea", c.liquid === "tea");
  }
  hand.element.textContent = hand.liquid ?? "Nothing";
}

function handleClick(container) {
  if (!hand.liquid) {
    if (!container.liquid) {
      window.alert(`The ${container.element.id} is empty!!!`);
      return;
    }
    hand.liquid = container.liquid;
    container.liquid = null;
  } else {
    if (container.liquid) {
      window.alert(
        `The ${container.element.id}'s already full. It's holding ${container.liquid} right now ~`,
      );
      return;
    }
    container.liquid = hand.liquid;
    hand.liquid = null;
  }
  render();
}

for (const c of containers) {
  c.element.addEventListener("click", () => handleClick(c));
}

render();
