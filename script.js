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
  if (!hand.liquid) {
    if (classList.contains("coffee")) {
      hand.liquid = "coffee";
      classList.toggle("coffee", false);
    } else if (classList.contains("tea")) {
      hand.liquid = "tea";
      classList.toggle("tea", false);
    } else {
      window.alert("The container is empty!!!");
    }

    hand.element.textContent = hand.liquid;
  } else {
    window.alert(
      "You're still holding a liquid !!!,drop it in a container first!",
    );
  }
  console.log("hand.liquid", hand.liquid);

  return hand.liquid;
}

function dropLiquid(e) {
  const classList = e.currentTarget.classList;

  if (classList.contains("coffee") || classList.contains("tea")) {
    window.alert("The container's already full");
  } else {
    classList.toggle(hand.liquid);

    hand.liquid = undefined;
  }

  hand.element.textContent = hand.liquid ?? "Nothing";
}

cup.element.addEventListener("click", (e) => {
  if (!hand.liquid) {
    getLiquid(e);
  } else {
    dropLiquid(e);
  }
});

glass.element.addEventListener("click", (e) => {
  if (!hand.liquid) {
    getLiquid(e);
  } else {
    dropLiquid(e);
  }
});

bucket.element.addEventListener("click", (e) => {
  if (!hand.liquid) {
    getLiquid(e);
  } else {
    dropLiquid(e);
  }
});
