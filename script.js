const cup = {
  element: document.getElementById("cup"),
  liquid: "coffee",
};
const glass = {
  element: document.getElementById("glass"),
  liquid: "tea",
};
const bucket = {
  element: document.getElementById("bucket"),
  liquid: undefined,
};
const hand = {
  element: document.getElementById("hand"),
  liquid: undefined,
};

function getLiquid(e) {
  const classList = e.currentTarget.classList;
  const containerName = e.currentTarget.id;
  if (!hand.liquid) {
    if (classList.contains("coffee")) {
      hand.liquid = "coffee";
      classList.toggle("coffee", false);
    } else if (classList.contains("tea")) {
      hand.liquid = "tea";
      classList.toggle("tea", false);
    } else {
      window.alert(`The ${containerName} is empty!!!`);
    }

    hand.element.textContent = hand.liquid ?? "Nothing";
  } else {
    window.alert(
      `"You're still holding ${hand.liquid} !!!,drop it on a container first!"`,
    );
  }

  return hand.liquid;
}

function dropLiquid(e) {
  const classList = e.currentTarget.classList;
  const containerName = e.currentTarget.id;

  if (classList.contains("coffee") || classList.contains("tea")) {
    window.alert(
      `The ${containerName}'s already full, it's holding ${classList[1]} right now!`,
    );
  } else {
    classList.toggle(hand.liquid);

    hand.liquid = undefined;
  }

  hand.element.textContent = hand.liquid ?? "Nothing";
}

for (const c of [cup, glass, bucket]) {
  c.element.addEventListener("click", (e) => {
    hand.liquid ? dropLiquid(e) : getLiquid(e);
  });
}
