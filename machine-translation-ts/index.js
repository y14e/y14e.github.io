// src/index.ts
var isInitialized = false;
function detectMachineTranslation() {
  if (isInitialized) {
    console.warn("Already initialized");
    return () => {
    };
  }
  const root = document.documentElement;
  const title = document.querySelector("title");
  if (!title) {
    throw new Error("Missing <title> element");
  }
  const { language } = new Intl.Locale(navigator.language);
  const strategies = [
    {
      attribute: "class",
      element: root,
      test: () => [...root.classList].some((v) => /translated-(ltr|rtl)/.test(v))
    },
    {
      attribute: "_msttexthash",
      element: title,
      test: () => title.hasAttribute("_msttexthash")
    },
    {
      attribute: "lang",
      element: root,
      test: () => new Intl.Locale(root.lang).language !== language
    }
  ];
  const map = /* @__PURE__ */ new Map();
  for (const { attribute, element } of strategies) {
    map.getOrInsertComputed(element, () => /* @__PURE__ */ new Set()).add(attribute);
  }
  function onMutate() {
    if (!strategies.some((v) => v.test())) {
      return;
    }
    window.dispatchEvent(new CustomEvent("machinetranslationdetected"));
    observer?.disconnect();
    observer = null;
  }
  let observer = new MutationObserver(onMutate);
  for (const [element, attributes] of map) {
    observer.observe(element, { attributeFilter: [...attributes] });
  }
  isInitialized = true;
  return () => {
    observer?.disconnect();
    observer = null;
    map.clear();
    isInitialized = false;
  };
}

export { detectMachineTranslation };
