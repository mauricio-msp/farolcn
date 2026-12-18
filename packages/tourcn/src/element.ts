type Attributes = Record<string, string | number | boolean | undefined>

export function createElement<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  attributes: Attributes = {},
  children: (Node | string | null)[] = [],
) {
  const element = document.createElement(tag)

  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === false) continue

    element.setAttribute(name, value === true ? '' : String(value))
  }

  element.append(...children.filter((child) => child !== null))

  return element
}
