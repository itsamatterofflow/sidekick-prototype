// Not in Figma: living catalog of the Vitech-library components as built here, with their
// states, plus the tokens they use. Route: /design-system.
import { useState } from 'react';
import AppHeader from '../../components/AppHeader/AppHeader.jsx';
import Avatar from '../../components/Avatar/Avatar.jsx';
import Button from '../../components/Button/Button.jsx';
import Card from '../../components/Card/Card.jsx';
import DateField from '../../components/DateField/DateField.jsx';
import Dialog from '../../components/Dialog/Dialog.jsx';
import Disclosure from '../../components/Disclosure/Disclosure.jsx';
import Field from '../../components/Field/Field.jsx';
import LinkCard from '../../components/LinkCard/LinkCard.jsx';
import Menu from '../../components/Menu/Menu.jsx';
import PageHeader from '../../components/PageHeader/PageHeader.jsx';
import Placeholder from '../../components/Placeholder/Placeholder.jsx';
import Select from '../../components/Select/Select.jsx';
import Skeleton from '../../components/Skeleton/Skeleton.jsx';
import Spinner from '../../components/Spinner/Spinner.jsx';
import StepItem from '../../components/StepItem/StepItem.jsx';
import Tag from '../../components/Tag/Tag.jsx';
import TextArea from '../../components/TextArea/TextArea.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import { useToast } from '../../components/Toast/useToast.js';
import { PEOPLE } from '../../seed/people.js';
import '../../components/StepItem/StepItem.css';
import './DesignSystem.css';

const COLORS = [
  'primary',
  'primary-container',
  'primary-variant',
  'on-primary',
  'on-primary-variant',
  'surface',
  'surface-variant',
  'surface-container',
  'surface-high-contrast',
  'surface-dim',
  'outline',
  'on-surface',
  'on-surface-variant',
  'on-surface-container',
  'red-100',
  'success',
];
const SPACES = ['xxxxs', 'xxxs', 'xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl', 'xxxl', 'xxxxl'];
const TYPE = [
  ['heading/md', 'ds-type--heading', '18 Bold'],
  ['label/md', 'ds-type--label-md', '14 Medium'],
  ['body/md', 'ds-type--body-md', '14 Regular'],
  ['label/sm', 'ds-type--label-sm', '12 Medium'],
  ['body/sm', 'ds-type--body-sm', '12 Regular'],
];
const LEADS = PEOPLE.map((p) => ({ value: p.id, label: p.name }));
const STATES = ['Accepting Comments', 'Locked', 'Closed'].map((s) => ({
  value: s,
  label: s,
  icon: 'status',
}));

function Section({ title, children }) {
  return (
    <section className="ds-section" aria-labelledby={`ds-${title}`}>
      <h2 className="ds-section__title" id={`ds-${title}`}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ label, children }) {
  return (
    <div className="ds-row">
      <p className="ds-row__label">{label}</p>
      <div className="ds-row__items">{children}</div>
    </div>
  );
}

export default function DesignSystem() {
  const toast = useToast();
  const [lead, setLead] = useState([]);
  const [state, setState] = useState('Accepting Comments');
  const [date, setDate] = useState('');
  const [dialog, setDialog] = useState(false);
  const me = PEOPLE[0];

  return (
    <>
      <AppHeader variant="builder" title="Design system" user={me} />
      <main className="ds">
        <header className="ds__intro">
          <h1 className="ds__title">Sidekick design system</h1>
          <p>
            Components built from the Vitech UI Library (Fluent 2). Every value comes from{' '}
            <code>src/styles/tokens.css</code>.
          </p>
        </header>

        <Section title="Color">
          <div className="ds-swatches">
            {COLORS.map((c) => (
              <div key={c} className="ds-swatch">
                <span className="ds-swatch__chip" style={{ background: `var(--${c})` }} />
                <code>--{c}</code>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Spacing">
          <div className="ds-spaces">
            {SPACES.map((s) => (
              <div key={s} className="ds-space">
                <span className="ds-space__bar" style={{ width: `var(--space-${s})` }} />
                <code>--space-{s}</code>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Type">
          {TYPE.map(([name, cls, spec]) => (
            <Row key={name} label={`${name} · ${spec}`}>
              <span className={cls}>Review the avionics architecture</span>
            </Row>
          ))}
        </Section>

        <Section title="Buttons">
          <Row label="Primary">
            <Button>Publish</Button>
            <Button icon="add">New review</Button>
            <Button iconAfter="arrow-right">Continue</Button>
            <Button loading>Publishing</Button>
            <Button disabled>Disabled</Button>
            <Button icon="add" aria-label="Add" />
          </Row>
          <Row label="Secondary">
            <Button variant="secondary">Save to drafts</Button>
            <Button variant="secondary" icon="add">
              Add
            </Button>
            <Button variant="secondary" disabled>
              Disabled
            </Button>
          </Row>
          <Row label="Tertiary">
            <Button variant="tertiary">Start</Button>
            <Button variant="tertiary" size="sm">
              Start
            </Button>
            <Button variant="tertiary" disabled>
              Disabled
            </Button>
          </Row>
          <Row label="Subtle (icon)">
            <Button variant="subtle" icon="menu" aria-label="Open navigation" />
            <Button variant="subtle" icon="more" aria-label="More actions" />
            <Button variant="subtle" size="sm" icon="dismiss" aria-label="Close" />
          </Row>
        </Section>

        <Section title="Inputs">
          <div className="ds-grid">
            <Field label="Review Name" required>
              {(p) => <TextField {...p} placeholder="Enter review name" />}
            </Field>
            <Field label="Review Name" required error="Enter a review name.">
              {(p) => <TextField {...p} invalid placeholder="Enter review name" />}
            </Field>
            <Field label="Password" hint="Forgot password?">
              {(p) => <TextField {...p} revealable placeholder="Enter your password" />}
            </Field>
            <Field label="Disabled">{(p) => <TextField {...p} disabled defaultValue="83" />}</Field>
            <Field label="Lead" required>
              {(p) => (
                <Select
                  {...p}
                  multiple
                  options={LEADS}
                  value={lead}
                  onChange={setLead}
                  leadingIcon="person"
                  placeholder="Team Member"
                  heading="Team"
                />
              )}
            </Field>
            <Field label="Locking Date" required>
              {(p) => <DateField {...p} value={date} onChange={(e) => setDate(e.target.value)} />}
            </Field>
            <Field label="Purpose" className="ds-grid__wide">
              {(p) => <TextArea {...p} placeholder="Enter the purpose of this Review" />}
            </Field>
          </div>
          <Row label="Compact select (published header)">
            <Select
              size="sm"
              aria-label="Review status"
              options={STATES}
              value={state}
              onChange={setState}
            />
            <Menu
              label="More actions"
              items={[
                { label: 'Edit review', onSelect: () => toast.show({ title: 'Edit review' }) },
                { label: 'Duplicate', onSelect: () => toast.show({ title: 'Duplicate' }) },
                { label: 'Archive', disabled: true },
              ]}
            />
          </Row>
        </Section>

        <Section title="Tags">
          <Row label="sm">
            <Tag tone="neutral">Current</Tag>
            <Tag tone="primary">Start</Tag>
            <Tag tone="primary">Static</Tag>
            <Tag tone="soon">Coming soon!</Tag>
            <Tag tone="outline" icon="calendar">
              Locked 03/01/2025
            </Tag>
          </Row>
          <Row label="md">
            <Tag tone="container" size="md">
              Static Review
            </Tag>
          </Row>
        </Section>

        <Section title="Avatars">
          <Row label="md / sm with name">
            {PEOPLE.map((p) => (
              <Avatar key={p.id} person={p} />
            ))}
            {PEOPLE.map((p) => (
              <Avatar key={`n-${p.id}`} person={p} size="sm" showName />
            ))}
          </Row>
        </Section>

        <Section title="Review builder">
          <div className="ds-split">
            <ol className="step-list">
              <StepItem icon="document" label="Review Details" status="current" to="#" />
              <StepItem icon="lens" label="Lens" status="start" to="#" />
              <StepItem icon="folder-search" label="Digital Review Package" status="start" to="#" />
              <StepItem icon="tasks" label="Tasks" status="edit" to="#" />
              <StepItem icon="workflow" label="Workflow" status="soon" />
            </ol>
            <div className="ds-stack">
              <LinkCard icon="lens" label="Lens" to="#" />
              <LinkCard icon="tasks" label="Tasks" to="#" />
              <LinkCard icon="workflow" label="Workflow" disabled />
            </div>
          </div>
        </Section>

        <Section title="Cards and sections">
          <div className="ds-stack">
            <Disclosure title="Purpose">
              <p>Confirm the avionics architecture meets the mission requirements.</p>
            </Disclosure>
            <Disclosure title="Guidance" defaultOpen={false}>
              <p>Leave one comment per issue.</p>
            </Disclosure>
            <Card>Plain card</Card>
          </div>
        </Section>

        <Section title="Headers">
          <div className="ds-stack ds-frame">
            <AppHeader variant="app" title="Review Details" user={me} notifications={2} />
            <PageHeader
              title="Lunar Lander Avionics PDR"
              headingLevel={3}
              extras={<Tag tone="primary">Static</Tag>}
              actions={<Button>Publish</Button>}
            />
          </div>
        </Section>

        <Section title="Feedback">
          <Row label="Toast">
            <Button
              variant="secondary"
              onClick={() => toast.show({ title: 'Review published', tone: 'success' })}
            >
              Success toast
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                toast.show({
                  title: 'Draft saved',
                  description: 'Your changes are saved automatically.',
                  tone: 'info',
                })
              }
            >
              Info toast
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                toast.show({
                  title: 'Something happened',
                  description: 'Description',
                  tone: 'warning',
                })
              }
            >
              Warning toast
            </Button>
          </Row>
          <Row label="Dialog">
            <Button variant="secondary" onClick={() => setDialog(true)}>
              Open dialog
            </Button>
            <Dialog
              open={dialog}
              onClose={() => setDialog(false)}
              title="For Login Assistance"
              actions={<Button onClick={() => setDialog(false)}>OK</Button>}
            >
              Please contact your Vitech Support or GENESYS Administrator.
            </Dialog>
          </Row>
          <Row label="Spinner / skeleton">
            <Spinner label="Signing in…" />
            <Spinner />
            <div className="ds-skeletons">
              <Skeleton width={180} height={18} />
              <Skeleton width={260} />
              <Skeleton width={24} height={24} round />
            </div>
          </Row>
          <Placeholder title="Placeholder" note="Gray stand-in for undesigned screens." />
        </Section>
      </main>
    </>
  );
}
