import { useId } from 'react';
import { ArrowDownIcon, ArrowRightIcon, Button, Lettering } from '@plop-ui/react';

export default function Disclosure({ title, open, onToggle, children, level = 3, variant = 'plain' }) {
  const panelId = useId();
  const Heading = `h${level}`;

  return (
    <section>
      <Heading className="disclosure-heading">
        <Button
          variant={variant}
          size="sm"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => onToggle(!open)}
        >
          <span className="disclosure-label">
            <Lettering amp={1.8}>{title}</Lettering>
            {open ? <ArrowDownIcon /> : <ArrowRightIcon />}
          </span>
        </Button>
      </Heading>
      <div id={panelId} hidden={!open}>
        {open && children}
      </div>
    </section>
  );
}
