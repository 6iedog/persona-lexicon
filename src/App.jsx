import { useEffect, useRef, useState } from 'react';
import { Button, Heading, Select, Switch, Tab, TabList, Tabs, Toaster } from '@plop-ui/react';
import FeatureGroup from './components/FeatureGroup.jsx';
import PromptPreview from './components/PromptPreview.jsx';
import RecipeManager from './components/RecipeManager.jsx';
import { availableOptions, choose, compose, composeNegative, removeUnavailable } from './composer.js';
import { isDisclosureExpanded } from './disclosure-state.js';
import rawModules from './data/modules.js';
import { flattenDimensions, flattenOptions, labelsById } from './data/model.js';
import { copy, dimensionLabel, groupTitle, moduleText } from './locales.js';
import { restoreRecipe } from './recipes.js';

const localeKey = 'persona-atlas.interface-language';
const localeOptions = [
  { value: 'zh', label: '中文' },
  { value: 'en', label: 'English' },
];
const modules = rawModules.map(module => ({
  ...module,
  labels: labelsById(module.groups),
  options: flattenOptions(module.groups),
}));
const modulesById = Object.fromEntries(modules.map(module => [module.id, module]));
const moduleNavigation = [
  { id: 'avatar', variant: 'ink' },
  { id: 'body', variant: 'mint' },
  { id: 'pose', variant: 'mustard' },
  { id: 'clothing', variant: 'tomato' },
  { id: 'scene', variant: 'plain' },
  { id: 'style', variant: 'periwinkle' },
];

function initialLocale() {
  try {
    return localStorage.getItem(localeKey) === 'en' ? 'en' : 'zh';
  } catch {
    return 'zh';
  }
}

export default function App() {
  const toastLayer = useRef(null);
  const [activeId, setActiveId] = useState(modules[0].id);
  const [locale, setLocale] = useState(initialLocale);
  const [showAllPrompts, setShowAllPrompts] = useState(true);
  const [workspaces, setWorkspaces] = useState(() => Object.fromEntries(modules.map(module => [module.id, {
    selected: [], negativeText: '', groups: {}, details: {},
  }])));
  const activeModule = modulesById[activeId];
  const moduleContent = moduleText(activeModule, locale);
  const text = copy[locale];
  const workspace = workspaces[activeId];
  const optionsByDimension = Object.groupBy(availableOptions(activeModule, workspace.selected), option => option.dimension);
  const dimensionNodes = flattenDimensions(activeModule.groups.flatMap(group => group.dimensions));
  const labels = Object.fromEntries(dimensionNodes.map(dimension => [
    dimension.id, dimensionLabel(dimension.id, dimension.label, locale),
  ]));
  const dimensions = Object.fromEntries(dimensionNodes.map(dimension => [
    dimension.id, { ...dimension, label: labels[dimension.id], options: optionsByDimension[dimension.id] ?? [] },
  ]));
  const promptGroups = modules.map(module => {
    const moduleWorkspace = workspaces[module.id];
    const modulePrompts = compose(module, moduleWorkspace.selected, locale);
    return {
      id: module.id,
      label: moduleText(module, locale).label,
      labels: module.labels,
      selected: modulePrompts.selected,
      positive: modulePrompts.positive,
      negative: composeNegative(modulePrompts.negative, moduleWorkspace, locale),
    };
  });
  const prompts = promptGroups.find(group => group.id === activeId);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title = copy[locale].pageTitle;
  }, [locale]);

  function changeLocale(nextLocale) {
    setLocale(nextLocale);
    try {
      localStorage.setItem(localeKey, nextLocale);
    } catch {}
  }

  function updateWorkspace(update) {
    setWorkspaces(current => ({ ...current, [activeId]: { ...current[activeId], ...update(current[activeId]) } }));
  }

  function updateSelection(moduleId, nextSelected) {
    setWorkspaces(current => ({ ...current, [moduleId]: { ...current[moduleId], selected: nextSelected } }));
  }

  function selectOption(id) {
    updateSelection(activeId, choose(activeModule, workspace.selected, id));
  }

  function removeOption(id) {
    updateSelection(activeId, removeUnavailable(activeModule, workspace.selected.filter(selectedId => selectedId !== id)));
  }

  function removePromptOption(moduleId, optionId) {
    const module = modulesById[moduleId];
    const current = workspaces[moduleId];
    updateSelection(moduleId, removeUnavailable(module, current.selected.filter(id => id !== optionId)));
  }

  function clearAllModules() {
    setWorkspaces(current => Object.fromEntries(modules.map(module => [
      module.id, { ...current[module.id], selected: [] },
    ])));
  }

  function placeToastLayer(dialogOpen) {
    const layer = toastLayer.current;
    if (dialogOpen) {
      layer.popover = 'manual';
      layer.showPopover();
    } else {
      layer.hidePopover();
      layer.removeAttribute('popover');
    }
  }

  return (
    <>
      <header className="app-masthead">
        <Heading level={1}>Persona Atlas</Heading>
        <nav aria-label={text.modules} className="module-nav">
          {moduleNavigation.map(({ id, variant }) => {
            const isActive = id === activeId;
            return (
              <Button
                key={id}
                size="sm"
                variant={variant}
                buddy
                burst="confetti"
                aria-current={isActive || undefined}
                onClick={() => setActiveId(id)}
              >{moduleText(modulesById[id], locale).label}</Button>
            );
          })}
        </nav>
        <div className="header-actions inline-items">
          <RecipeManager
            locale={locale}
            workspaces={workspaces}
            negativePrompts={Object.fromEntries(promptGroups.map(group => [group.id, group.negative]))}
            onOpenChange={placeToastLayer}
            onLoad={recipe => setWorkspaces(current => restoreRecipe(modules, current, recipe))}
          />
          <Select
            className="locale-select"
            size="sm"
            label={text.interfaceLanguage}
            options={localeOptions}
            value={locale}
            onValueChange={changeLocale}
          />
        </div>
      </header>
      <main className="workspace">
        <section className="stack">
          <Tabs key={activeId} defaultValue={activeModule.groups[0]?.id ?? ''} className="feature-tabs">
            <TabList label={moduleContent.label}>
              {activeModule.groups.map(group => (
                <Tab key={group.id} value={group.id}>{groupTitle(group, locale)}</Tab>
              ))}
            </TabList>
            {activeModule.groups.map(group => (
              <FeatureGroup
                key={group.id}
                group={group}
                tabbed={activeId !== 'clothing'}
                locale={locale}
                dimensions={dimensions}
                selected={workspace.selected}
                details={workspace.details}
                open={isDisclosureExpanded(workspace.groups, group.id)}
                onChoose={selectOption}
                onToggle={nextOpen => updateWorkspace(current => ({ groups: { ...current.groups, [group.id]: nextOpen } }))}
                onToggleDetail={(id, open) => updateWorkspace(current => ({ details: { ...current.details, [id]: open } }))}
              />
            ))}
          </Tabs>
        </section>
        <PromptPreview
          title={text.promptPreviewTitle}
          labels={labels}
          locale={locale}
          prompts={prompts}
          promptGroups={promptGroups}
          showAllPrompts={showAllPrompts}
          onShowAllPromptsChange={setShowAllPrompts}
          onRemove={removeOption}
          onClear={() => updateSelection(activeId, [])}
          onRemoveModuleOption={removePromptOption}
          onClearAll={clearAllModules}
        />
      </main>
      <div className="app-toast-layer" ref={toastLayer}>
        <Toaster />
      </div>
    </>
  );
}
