function getLocators(element) {
  const locators = {};
  if (element.id) locators.id = element.id;
  locators.css = getUniqueCSSSelector(element);
  const text = (element.innerText || element.textContent || "").trim();
  if (text && text.length <= 100) locators.text = text;
  locators.xpath = getXPath(element);
  return locators;
}

function getUniqueCSSSelector(el) {
  if (el.id) return `#${el.id}`;
  const path = [];
  while (el && el.nodeType === Node.ELEMENT_NODE) {
    let selector = el.nodeName.toLowerCase();
    if (el.className) {
      const classes = el.className.trim().split(/\s+/).join(".");
      selector += "." + classes;
    }
    const index = [...el.parentNode.children].indexOf(el) + 1;
    selector += `:nth-child(${index})`;
    path.unshift(selector);
    el = el.parentNode;
  }
  return path.join(" > ");
}

function getXPath(el) {
  if (el.id) return `//*[@id="${el.id}"]`;
  const parts = [];
  while (el && el.nodeType === Node.ELEMENT_NODE) {
    let index = 1;
    let sibling = el.previousSibling;
    while (sibling) {
      if (sibling.nodeType === 1 && sibling.nodeName === el.nodeName) index++;
      sibling = sibling.previousSibling;
    }
    const tagName = el.nodeName.toLowerCase();
    parts.unshift(`${tagName}[${index}]`);
    el = el.parentNode;
  }
  return "/" + parts.join("/");
}

function createTooltip(locators) {
  let tooltip = document.getElementById("locator-tooltip");
  if (!tooltip) {
    tooltip = document.createElement("div");
    tooltip.id = "locator-tooltip";
    document.body.appendChild(tooltip);
  }

  tooltip.innerHTML = "";
  Object.entries(locators).forEach(([type, value]) => {
    const line = document.createElement("div");
    line.className = "locator-line";

    const label = document.createElement("span");
    label.textContent = `${type}: `;
    label.style.fontWeight = "bold";

    const val = document.createElement("span");
    val.textContent = value;

    // const copy = document.createElement("button");
    // copy.textContent = "📋";
    // copy.title = "Copy to clipboard";
    // copy.className = "copy-btn";
    // copy.onclick = () => {
    //   navigator.clipboard.writeText(value);
    //   copy.textContent = "✅";
    //   setTimeout(() => (copy.textContent = "📋"), 1000);
    // };

    line.appendChild(label);
    line.appendChild(val);
    // line.appendChild(copy);
    tooltip.appendChild(line);
  });
}

document.addEventListener("mousemove", (e) => {
  const el = document.elementFromPoint(e.clientX, e.clientY);
  if (!el || el.id === "locator-tooltip") return;

  const locators = getLocators(el);
  createTooltip(locators);

  const tooltip = document.getElementById("locator-tooltip");
  tooltip.style.top = `${e.clientY + 15}px`;
  tooltip.style.left = `${e.clientX + 15}px`;
});
