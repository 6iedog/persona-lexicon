import { Radio, RadioGroup, TabPanel } from '@plop-ui/react';
import Disclosure from './Disclosure.jsx';
import { dimensionLabel, groupTitle, optionText } from '../locales.js';
import { isDisclosureExpanded } from '../disclosure-state.js';

function DimensionOptions({ dimension, locale, selected, onChoose }) {
  const value = dimension.options.find(option => selected.includes(option.id))?.id ?? '';
  function clearSelectedRadio(event) {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.type === 'radio' && target.value === value) {
      onChoose(value);
    }
  }

  return (
    <div onClick={clearSelectedRadio}>
      <RadioGroup legend={dimension.label} value={value} onValueChange={onChoose} className="option-grid" vertical={false}>
        {dimension.options.map(option => {
          const { label, description } = optionText(option, locale);
          return (
            <Radio key={option.id} value={option.id}>
              {option.exampleImage && (
                <span className="option-image" aria-hidden="true">
                  <img src={`${import.meta.env.BASE_URL}${option.exampleImage}`} alt="" loading="lazy" />
                </span>
              )}
              <span className="option-caption">
                <span>{label}</span>
                {description && <small>{description}</small>}
              </span>
            </Radio>
          );
        })}
      </RadioGroup>
    </div>
  );
}

function DimensionTree({ node, primary, dimensions, locale, selected, details, onChoose, onToggleDetail }) {
  const dimension = dimensions[node.id] ?? {
    ...node,
    label: dimensionLabel(node.id, node.label, locale),
    options: [],
  };
  const children = node.dimensions ?? [];
  const content = (
    <div className="stack disclosure-content">
      {dimension.options.length > 0 && <DimensionOptions dimension={dimension} locale={locale} selected={selected} onChoose={onChoose} />}
      {children.map(child => (
        <DimensionTree
          key={child.id}
          node={child}
          primary={false}
          dimensions={dimensions}
          locale={locale}
          selected={selected}
          details={details}
          onChoose={onChoose}
          onToggleDetail={onToggleDetail}
        />
      ))}
    </div>
  );

  if (primary || node.collapsible === false) return content;

  return (
    <Disclosure
      level={4}
      title={dimensionLabel(node.id, node.label, locale)}
      open={isDisclosureExpanded(details, node.id)}
      onToggle={nextOpen => onToggleDetail(node.id, nextOpen)}
    >
      {content}
    </Disclosure>
  );
}

export default function FeatureGroup({ group, dimensions, locale, selected, details, onChoose, onToggleDetail, tabbed = true, open, onToggle }) {
  const content = (
    <div className="stack disclosure-content">
        <DimensionTree
          node={group.dimensions[0]}
          primary
          dimensions={dimensions}
          locale={locale}
          selected={selected}
          details={details}
          onChoose={onChoose}
          onToggleDetail={onToggleDetail}
        />
        {group.dimensions.slice(1).map(node => (
          <DimensionTree
            key={node.id}
            node={node}
            primary={false}
            dimensions={dimensions}
            locale={locale}
            selected={selected}
            details={details}
            onChoose={onChoose}
            onToggleDetail={onToggleDetail}
          />
        ))}
    </div>
  );

  if (tabbed) return <TabPanel value={group.id}>{content}</TabPanel>;

  return (
    <Disclosure title={groupTitle(group, locale)} open={open} onToggle={onToggle} variant="periwinkle">
      {content}
    </Disclosure>
  );
}
