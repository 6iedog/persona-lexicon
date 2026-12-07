export function isDisclosureExpanded(state, id) {
  return state[id] ?? false;
}
