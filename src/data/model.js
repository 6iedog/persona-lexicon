export function flattenDimensions(nodes, result = []) {
  for (const node of nodes) {
    if (node.options) result.push(node);
    if (node.dimensions) flattenDimensions(node.dimensions, result);
  }
  return result;
}

export function flattenOptions(groups) {
  return flattenDimensions(groups.flatMap(group => group.dimensions)).flatMap(dimension =>
    dimension.options.map(({ dimension: _dimension, ...option }) => ({ ...option, dimension: dimension.id })),
  );
}

export function labelsById(groups) {
  return Object.fromEntries(flattenDimensions(groups.flatMap(group => group.dimensions))
    .map(dimension => [dimension.id, dimension.label]));
}

export function optionsById(groups) {
  return Object.fromEntries(flattenDimensions(groups.flatMap(group => group.dimensions))
    .map(dimension => [dimension.id, dimension.options]));
}
