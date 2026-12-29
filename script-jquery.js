const containers = [
  { element: $("#cup"), liquid: "coffee" },
  { element: $("#bucket"), liquid: null },
  { element: $("#glass"), liquid: "tea" },
];

const hand = { element: $("#hand"), liquid: null };

function render() {
  for (const c of containers) {
    c.element.toggleClass("coffee", c.liquid === "coffee");
    c.element.toggleClass("tea", c.liquid === "tea");
  }

  hand.element.text(hand.liquid ?? "Nothing");
}

function handleClick(container) {
  console.log(container);
  if (!hand.liquid) {
    if (!container.liquid) {
      window.alert(`The ${container.element.attr("id")} is empty!!!`);
      return;
    }
    hand.liquid = container.liquid;
    container.liquid = null;
  } else {
    if (container.liquid) {
      window.alert(
        `The ${container.element.attr("id")}'s already full. It's holding ${container.liquid} right now ~`,
      );
      return;
    }
    container.liquid = hand.liquid;
    hand.liquid = null;
  }
  render();
}

for (const c of containers) {
  c.element.on("click", () => handleClick(c));
}

render();
