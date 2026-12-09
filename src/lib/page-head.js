import pages from "./page-meta.json";

function setHeadElement(tag, key, name, attr, value) {
  let element = document.head.querySelector(`${tag}[${key}="${name}"]`);
  if (value == null) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement(tag);
    element.setAttribute(key, name);
    document.head.appendChild(element);
  }
  element.setAttribute(attr, value);
}

export default function updatePageHead(pathname) {
  const route = pathname.replace(/\/+$/, "") || "/";
  const exists = Object.hasOwn(pages, route) && route !== "/404";
  const [title, description] = exists ? pages[route] : pages["/404"];
  const canonical = exists
    ? new URL(
        window.location.pathname.replace(/\/?$/, "/"),
        window.location.origin,
      ).href
    : null;
  document.title = title;
  setHeadElement("meta", "name", "description", "content", description);
  setHeadElement("meta", "property", "og:title", "content", title);
  setHeadElement("meta", "property", "og:description", "content", description);
  setHeadElement("link", "rel", "canonical", "href", canonical);
  setHeadElement("meta", "property", "og:url", "content", canonical);
  setHeadElement(
    "meta",
    "name",
    "robots",
    "content",
    exists ? null : "noindex",
  );
}
