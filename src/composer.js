export function availableOptions(module, choices) {
  return module.options.filter(option => !option.requires || choices.includes(option.requires));
}

export function choose(module, choices, optionId) {
  const option = availableOptions(module, choices).find(candidate => candidate.id === optionId);
  if (!option) return choices;
  const dimensionIds = new Set(module.options.filter(candidate => candidate.dimension === option.dimension).map(candidate => candidate.id));
  const next = choices.filter(id => !dimensionIds.has(id));
  if (!choices.includes(optionId)) next.push(optionId);
  return removeUnavailable(module, next);
}

export function removeUnavailable(module, choices) {
  const available = new Set(availableOptions(module, choices).map(option => option.id));
  return choices.filter(id => available.has(id));
}

export function compose(module, choices, language) {
  const selected = availableOptions(module, choices).filter(option => choices.includes(option.id));
  const separator = language === 'zh' ? '，' : ', ';
  const positive = selected.map(option => option.positive[language] || (language === 'zh' ? option.label : null)).filter(Boolean);
  const negative = [...new Set(selected.map(option => option.negative[language]).filter(Boolean))];
  if (module.id !== 'avatar' && positive.length && module.prefix?.[language]) positive.unshift(module.prefix[language]);
  return { selected, positive: positive.join(separator), negative: negative.join(separator) };
}

export function composeNegative(moduleNegative, workspace, language) {
  const snapshotMatchesSelection = Array.isArray(workspace.negativePromptSelectedIds)
    && workspace.negativePromptSelectedIds.length === workspace.selected.length
    && workspace.negativePromptSelectedIds.every(id => workspace.selected.includes(id));
  const automaticNegative = workspace.negativePromptVersion === 2
    && workspace.negativePromptLocale === language && snapshotMatchesSelection
    ? workspace.negativePrompt
    : moduleNegative;
  return [automaticNegative, workspace.negativeText.trim()].filter(Boolean).join('\n');
}
