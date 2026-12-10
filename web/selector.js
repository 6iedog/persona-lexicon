import { availableOptions, choose } from '../src/composer.js';
import { flattenOptions } from '../src/data/model.js';
import { copy, dimensionLabel, groupTitle, moduleText, optionText } from '../src/locales.js';

const moduleIds = ['avatar', 'body', 'pose', 'clothing', 'scene', 'style'];
const nodeName = 'PersonaLexiconNode';
const text = {
  en: {
    title: 'Choose Persona Features',
    groups: 'Feature groups',
    language: 'Prompt language',
    loading: 'Loading the lexicon…',
    loadError: 'Could not load the lexicon. Close the selector and try again.',
    cancel: 'Cancel',
    apply: 'Apply',
  },
  zh: {
    title: '选择人物特征',
    groups: '特征分组',
    language: '提示词语言',
    loading: '正在加载词库…',
    loadError: '无法加载词库。请关闭选择器后重试。',
    cancel: '取消',
    apply: '应用',
  },
};

export function getComfyUILocale(app) {
  const locale = app.extensionManager.setting.get('Comfy.Locale');
  const language = typeof locale === 'string' ? locale.toLowerCase().split(/[-_]/)[0] : '';
  return language === 'zh' || language === 'en' ? language : 'other';
}

function decodeOptionIds(value) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter(id => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function createPersonaExtension(app, open = openSelector) {
  return {
    name: 'persona-lexicon.Selector',
    beforeRegisterNodeDef(nodeType, nodeData) {
      if (nodeData.name !== nodeName) return;

      const { onNodeCreated } = nodeType.prototype;
      nodeType.prototype.onNodeCreated = function (...args) {
        const result = onNodeCreated?.apply(this, args);
        const ids = this.widgets?.find(widget => widget.name === 'option_ids');
        const language = this.widgets?.find(widget => widget.name === 'language');
        if (!ids || !language) return result;
        const locale = getComfyUILocale(app) === 'zh' ? 'zh' : 'en';
        ids.hidden = true;
        language.hidden = true;
        language.value = locale;

        let editing = false;
        const widget = this.addWidget('button', text[locale].title, null, async () => {
          if (editing) return;
          editing = true;
          try {
            const nodeId = this.id;
            const next = await open({
              optionIds: decodeOptionIds(ids.value),
              language: language.value === 'zh' || language.value === 'en' ? language.value : locale,
              locale: getComfyUILocale(app) === 'zh' ? 'zh' : 'en',
            });
            const graph = this.graph;
            if (!next || graph?.getNodeById(nodeId) !== this) return;
            const nextIds = JSON.stringify(next.optionIds);
            if (ids.value === nextIds && language.value === next.language) return;
            graph.canvasAction(canvas => canvas.emitBeforeChange());
            graph.beforeChange(this);
            try {
              ids.value = nextIds;
              language.value = next.language;
            } finally {
              graph.afterChange(this);
              graph.canvasAction(canvas => canvas.emitAfterChange());
            }
            this.setDirtyCanvas?.(true, true);
          } finally {
            editing = false;
          }
        });
        widget.serialize = false;
        return result;
      };
    },
  };
}

function restoreChoices(module, optionIds) {
  const optionsById = new Map(module.options.map(option => [option.id, option]));
  let pending = [...new Set(optionIds)].map(id => optionsById.get(id)).filter(Boolean);
  let choices = [];
  while (pending.length) {
    const deferred = [];
    for (const option of pending) {
      if (option.requires && !choices.includes(option.requires)) {
        deferred.push(option);
      } else {
        choices = choose(module, choices, option.id);
      }
    }
    if (deferred.length === pending.length) break;
    pending = deferred;
  }
  return choices;
}

export function createSelectionDraft(libraries, { optionIds, language }) {
  const workspaces = new Map(libraries.map(library => {
    const module = { options: flattenOptions(library.groups) };
    return [library.id, { module, choices: restoreChoices(module, optionIds) }];
  }));

  return {
    language,
    get optionIds() {
      return Array.from(workspaces.values()).flatMap(workspace => workspace.choices);
    },
    available(moduleId) {
      const { module, choices } = workspaces.get(moduleId);
      return availableOptions(module, choices);
    },
    toggle(moduleId, optionId) {
      const workspace = workspaces.get(moduleId);
      workspace.choices = choose(workspace.module, workspace.choices, optionId);
    },
  };
}

function assetUrl(path) {
  return new URL(path, import.meta.url);
}

let librariesPromise;
function loadLibraries() {
  librariesPromise ??= Promise.all(moduleIds.map(async id => {
    const response = await fetch(assetUrl(`data/${id}.json`));
    if (!response.ok) throw new Error(`Could not load ${id}: ${response.status}`);
    return response.json();
  })).catch(error => {
    librariesPromise = undefined;
    throw error;
  });
  return librariesPromise;
}

function element(tag, className, label) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (label) item.textContent = label;
  return item;
}

function button(label, onClick) {
  const control = element('button', null, label);
  control.type = 'button';
  control.addEventListener('click', onClick);
  return control;
}

function navigation(label) {
  const nav = element('nav', 'persona-selector-navigation');
  nav.setAttribute('aria-label', label);
  return nav;
}

function setActive(controls, activeId) {
  for (const [id, control] of controls) control.setAttribute('aria-pressed', id === activeId);
}

function renderDimension(dimension, locale, primary, onChoose) {
  const title = dimensionLabel(dimension.id, dimension.label, locale) ?? dimension.label;
  const collapsible = !primary && dimension.collapsible !== false;
  const section = element(collapsible ? 'details' : 'section', 'persona-selector-dimension');
  if (collapsible) section.append(element('summary', null, title));

  const fieldset = element('fieldset', 'persona-selector-options');
  fieldset.append(element('legend', collapsible ? 'persona-selector-sr-only' : null, title));
  const controls = (dimension.options ?? []).map(option => {
    const { label, description } = optionText(option, locale);
    const control = button(label, () => onChoose(option.id));
    if (description) control.append(element('small', null, description));
    fieldset.append(control);
    return [option.id, control];
  });
  if (controls.length) section.append(fieldset);
  else if (!collapsible) section.append(element('h4', null, title));

  const children = (dimension.dimensions ?? []).map(child => renderDimension(child, locale, false, onChoose));
  for (const child of children) section.append(child.section);

  return {
    section,
    update(available, selected) {
      let visible = false;
      for (const [id, control] of controls) {
        control.hidden = !available.has(id);
        control.setAttribute('aria-pressed', selected.has(id));
        if (!control.hidden) visible = true;
      }
      fieldset.hidden = !visible;
      for (const child of children) {
        child.update(available, selected);
        if (!child.section.hidden) visible = true;
      }
      section.hidden = !visible;
    },
  };
}

function renderLibrary(libraries, draft, locale, content, count) {
  const moduleNav = navigation(copy[locale].modules);
  const groupNav = navigation(text[locale].groups);
  const panel = element('div', 'persona-selector-panel');
  const moduleButtons = new Map();
  let groupButtons;
  let activeModule;
  const activeGroups = new Map();

  function showGroup(group) {
    activeGroups.set(activeModule.id, group.id);
    setActive(groupButtons, group.id);
    const dimensions = group.dimensions.map((dimension, index) =>
      renderDimension(dimension, locale, index === 0, id => {
        draft.toggle(activeModule.id, id);
        update();
      }),
    );

    function update() {
      const available = new Set(draft.available(activeModule.id).map(option => option.id));
      const selected = new Set(draft.optionIds);
      for (const dimension of dimensions) dimension.update(available, selected);
      count.textContent = copy[locale].selectedCount(selected.size);
    }

    panel.replaceChildren(...dimensions.map(dimension => dimension.section));
    panel.scrollTop = 0;
    update();
  }

  function showModule(module) {
    activeModule = module;
    setActive(moduleButtons, module.id);
    groupButtons = new Map(module.groups.map(group => [
      group.id,
      button(groupTitle(group, locale) ?? group.title, () => showGroup(group)),
    ]));
    groupNav.replaceChildren(...groupButtons.values());
    showGroup(module.groups.find(group => group.id === activeGroups.get(module.id)) ?? module.groups[0]);
  }

  for (const module of libraries) {
    const control = button(moduleText(module, locale)?.label ?? module.label, () => showModule(module));
    moduleButtons.set(module.id, control);
    moduleNav.append(control);
  }
  content.replaceChildren(moduleNav, groupNav, panel);
  showModule(libraries[0]);
}

function openSelector(state) {
  const { locale } = state;
  const labels = text[locale];
  if (!document.getElementById('persona-selector-styles')) {
    const style = element('link');
    style.id = 'persona-selector-styles';
    style.rel = 'stylesheet';
    style.href = assetUrl('selector.css');
    document.head.append(style);
  }

  const dialog = element('dialog', 'persona-selector');
  dialog.lang = locale;
  const title = element('h2', null, labels.title);
  title.id = 'persona-selector-title';
  dialog.setAttribute('aria-labelledby', title.id);
  const content = element('div', 'persona-selector-content');
  const status = element('p', 'persona-selector-status', labels.loading);
  status.setAttribute('role', 'status');
  content.append(status);
  const footer = element('footer');
  const count = element('span', 'persona-selector-count');
  count.setAttribute('aria-live', 'polite');
  const languageLabel = element('label', 'persona-selector-language', labels.language);
  const language = element('select');
  for (const [value, label] of [['zh', '中文'], ['en', 'English']]) {
    const option = element('option', null, label);
    option.value = value;
    option.lang = value;
    language.append(option);
  }
  language.value = state.language;
  language.disabled = true;
  languageLabel.append(language);
  const cancel = button(labels.cancel, () => dialog.close());
  cancel.autofocus = true;
  let applied = null;
  let draft;
  const apply = button(labels.apply, () => {
    draft.language = language.value;
    applied = draft;
    dialog.close();
  });
  apply.disabled = true;
  footer.append(count, languageLabel, cancel, apply);
  dialog.append(title, content, footer);

  return new Promise(resolve => {
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(applied);
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
    loadLibraries().then(libraries => {
      if (!dialog.open) return;
      draft = createSelectionDraft(libraries, state);
      renderLibrary(libraries, draft, locale, content, count);
      language.disabled = false;
      apply.disabled = false;
    }).catch(() => {
      if (dialog.open) content.replaceChildren(status);
      status.textContent = labels.loadError;
    });
  });
}
