import { Button, CopyIcon, Count, Heading, Sheet, Switch, Tag, TextArea, toast } from '@plop-ui/react';
import { copy, optionText } from '../locales.js';

function PromptField({ label, value, placeholder, variant, text }) {
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(text.copied);
    } catch {
      toast.error(text.copyError);
    }
  }

  return (
    <div className="stack">
      <TextArea label={label} value={value} placeholder={placeholder} rows={4} readOnly />
      <Button
        variant={variant}
        size="sm"
        disabled={!value}
        aria-label={text.copyPrompt(label)}
        iconLeft={<CopyIcon />}
        onClick={copyPrompt}
      >{text.copy}</Button>
    </div>
  );
}

export default function PromptPreview({
  title, labels, locale, prompts, promptGroups, showAllPrompts,
  onShowAllPromptsChange, onRemove, onClear, onRemoveModuleOption, onClearAll,
}) {
  const text = copy[locale];
  const selectedItems = showAllPrompts
    ? promptGroups.flatMap(group => group.selected.map(option => ({ option, moduleId: group.id, labels: group.labels })))
    : prompts.selected.map(option => ({ option, moduleId: null, labels }));
  const aggregatePrompt = key => showAllPrompts
    ? promptGroups
      .filter(group => group[key])
      .map(group => `${group.label}: ${group[key]}`)
      .join('\n\n')
    : prompts[key];
  const positivePrompt = aggregatePrompt('positive');
  const negativePrompt = aggregatePrompt('negative');

  return (
    <aside className="preview" aria-labelledby="preview-title">
      <Sheet tape="mint">
        <div className="stack">
          <div className="inline-items preview-heading">
            <Heading level={2} id="preview-title">{title}</Heading>
            <Switch checked={showAllPrompts} onCheckedChange={onShowAllPromptsChange} color="mint">
              {text.allModules}
            </Switch>
          </div>
          <PromptField label={text.positive} value={positivePrompt} placeholder={showAllPrompts ? text.emptyAllPrompts : text.emptyPositive} text={text} variant="ink" />
          <PromptField label={text.negative} value={negativePrompt} placeholder={showAllPrompts ? text.emptyAllPrompts : text.emptyNegative} text={text} variant="plain" />
          <section className="stack" aria-labelledby="selection-title">
            <div className="inline-items selection-header">
              <Heading id="selection-title" level={3}>{text.selected}</Heading>
              <Count size="sm" label={text.selectedCount(selectedItems.length)}>{selectedItems.length}</Count>
              <Button variant="plain" size="sm" burst="poof" disabled={!selectedItems.length} onClick={showAllPrompts ? onClearAll : onClear}>{text.clear}</Button>
            </div>
            {selectedItems.length ? (
              <ul className="selection-list inline-items">
                {selectedItems.map(({ option, moduleId, labels: itemLabels }) => {
                  const { label } = optionText(option, locale);
                  return (
                    <li key={option.id}>
                      <Tag className="selection-tag" tone="mint" removeLabel={text.remove(label)} onRemove={() => moduleId ? onRemoveModuleOption(moduleId, option.id) : onRemove(option.id)}>
                        {`${moduleId ? `${promptGroups.find(group => group.id === moduleId)?.label} · ` : ''}${itemLabels[option.dimension]} · ${label}`}
                      </Tag>
                    </li>
                  );
                })}
              </ul>
            ) : <p>{text.emptySelection}</p>}
          </section>
        </div>
      </Sheet>
    </aside>
  );
}
