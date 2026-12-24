import {
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  useEffect,
  useState,
} from 'react';
import { useLogicAction, useObjectChange, useSysvars } from '../queries';
import { useWebSocketContext } from '../hooks/useWebsocket';
import { useToast } from '../contexts/ToastContext';
import type { Sysvar } from '../types/types';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EditableName } from '../components/EditableName';
import { Button } from '../components/ui/button';
import { NewSysvarDialog } from './NewSysvarDialog';
import PlusIcon from '~icons/lucide/plus';
import SettingsIcon from '~icons/lucide/sliders-horizontal';
import { ListSkeletonItems } from '../components/ui/skeleton';
import { m } from '../paraglide/messages';
import { Input as UiInput } from '../components/ui/input';
import { NativeSelect } from '../components/ui/select';
import { sysvarFocusId } from '../hooks/focusModel';
import { useFocusFromHash } from '../hooks/useFocusFromHash';
import { usePageTitle } from '../contexts/PageTitleContext';
import { cn } from '../lib/utils';
import { errorText } from '../lib/errors';

type Children = { children: ReactNode };

export const Container = ({ children }: Children) => <div className="flex max-w-3xl flex-col gap-4">{children}</div>;

export const List = ({ children, loading, ...props }: HTMLAttributes<HTMLUListElement> & { loading?: boolean }) => (
  <ul
    className="tile-edge flex flex-col divide-y overflow-hidden rounded-2xl border bg-card"
    aria-busy={loading}
    {...props}
  >
    {loading ? <ListSkeletonItems /> : children}
    <li className="hidden px-4 py-8 text-center text-sm text-muted-foreground only:block">{m.EMPTY_LIST()}</li>
  </ul>
);

export const Item = ({ children, focus, className }: Children & { focus?: string; className?: string }) => (
  <li
    data-focus={focus}
    className={cn('flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-3', className)}
  >
    {children}
  </li>
);

export const Name = ({ children, className }: Children & { className?: string }) => (
  <span className={cn('flex min-w-40 flex-1 flex-wrap items-center gap-2 font-medium wrap-anywhere', className)}>
    {children}
  </span>
);

export const Controls = ({ children, className }: Children & { className?: string }) => (
  <span className={cn('flex flex-wrap items-center justify-end gap-2', className)}>{children}</span>
);

const Toggle = ({
  on,
  alarm,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { on: boolean; alarm?: boolean }) => (
  <button
    className={cn(
      'press h-10 min-w-16 rounded-full px-4 text-sm font-medium',
      on
        ? alarm
          ? 'bg-red-600 text-white shadow-[0_0_18px_-4px_rgba(220,38,38,0.6)]'
          : 'bg-green-600 text-white shadow-[0_0_18px_-4px_rgba(22,163,74,0.6)]'
        : 'bg-muted text-muted-foreground',
    )}
    {...props}
  />
);

const Input = (props: InputHTMLAttributes<HTMLInputElement>) => <UiInput className="w-28 text-right" {...props} />;

export const Badge = ({ children }: Children) => (
  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground">{children}</span>
);

// A text or number input that sets its value on Enter or when left
const DraftInput = ({
  label,
  value,
  numeric,
  onCommit,
}: {
  label: string;
  value: string;
  numeric?: boolean;
  onCommit: (value: string) => void;
}) => {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => {
    if (draft !== value) {
      onCommit(draft);
    }
  };
  return (
    <Input
      aria-label={label}
      inputMode={numeric ? 'decimal' : undefined}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => event.key === 'Enter' && commit()}
    />
  );
};

export const SysvarControl = ({
  sysvar,
  onSet,
}: {
  sysvar: Sysvar;
  onSet: (value: string | number | boolean) => void;
}) => {
  switch (sysvar.kind) {
    case 'bool':
    case 'alarm': {
      const on = sysvar.value === true;
      return (
        <Toggle
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={sysvar.name}
          on={on}
          alarm={sysvar.kind === 'alarm'}
          onClick={() => onSet(!on)}
        >
          {(on ? sysvar.trueName : sysvar.falseName) || (on ? '1' : '0')}
        </Toggle>
      );
    }
    case 'enum':
      return (
        <NativeSelect
          className="w-44"
          aria-label={sysvar.name}
          value={typeof sysvar.value === 'number' ? sysvar.value : ''}
          onChange={(event) => onSet(Number(event.target.value))}
        >
          {(sysvar.valueList ?? []).map((option, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the index is the value of the list item
            <option key={`${index}-${option}`} value={index}>
              {option}
            </option>
          ))}
        </NativeSelect>
      );
    case 'number':
      return (
        <>
          <DraftInput
            label={sysvar.name}
            numeric
            value={typeof sysvar.value === 'number' ? String(sysvar.value) : ''}
            onCommit={(draft) => {
              let value = Number(draft.replace(',', '.'));
              if (Number.isNaN(value)) return;
              if (sysvar.min !== undefined) value = Math.max(sysvar.min, value);
              if (sysvar.max !== undefined) value = Math.min(sysvar.max, value);
              onSet(value);
            }}
          />
          {sysvar.unit && <span className="text-muted-foreground">{sysvar.unit}</span>}
        </>
      );
    default:
      return <DraftInput label={sysvar.name} value={String(sysvar.value ?? '')} onCommit={(draft) => onSet(draft)} />;
  }
};

// A checkbox of a system variable as the WebUI's list has it: sichtbar
const OptionCheckbox = ({
  label,
  name,
  checked,
  onChange,
}: {
  label: string;
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
    <input
      type="checkbox"
      checked={checked}
      aria-label={`${label} ${name}`}
      onChange={(event) => onChange(event.target.checked)}
    />
    {label}
  </label>
);

export const Sysvars = () => {
  const { showToast } = useToast();
  const { userLevel, elevated } = useWebSocketContext();
  const canConfigure = userLevel === 'admin' && elevated;
  const { data: sysvars = [], isPending: loading } = useSysvars();
  const action = useLogicAction();
  const change = useObjectChange();
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Sysvar | null>(null);
  const [editing, setEditing] = useState<Sysvar | null>(null);
  useFocusFromHash(!loading);
  usePageTitle(m.SYSVARS());

  const runChange = (variables: Parameters<typeof change.mutate>[0], success: string, onSuccess?: () => void) =>
    change.mutate(variables, {
      onSuccess: () => {
        showToast(success, 'info');
        onSuccess?.();
      },
      onError: (error) => showToast(errorText(error, m.CHANGE_FAILED)),
    });

  return (
    <Container>
      {canConfigure && (
        <div className="flex justify-end">
          <Button variant="outline" onClick={() => setCreating(true)}>
            <PlusIcon />
            {m.NEW_SYSVAR()}
          </Button>
        </div>
      )}
      <List aria-label={m.SYSVARS()} loading={loading}>
        {sysvars
          .filter((sv) => sv.visible || userLevel === 'admin')
          .map((sysvar) => (
            <Item key={sysvar.id} focus={sysvarFocusId(sysvar.id)}>
              <div className="flex min-w-40 flex-1 flex-col gap-0.5">
                <span className="flex flex-wrap items-center gap-2">
                  {canConfigure ? (
                    <EditableName
                      name={sysvar.name}
                      onRename={(name) => runChange({ type: 'renameSysvar', id: sysvar.id, name }, m.RENAMED())}
                      onDelete={() => setDeleting(sysvar)}
                    />
                  ) : (
                    <Name>{sysvar.name}</Name>
                  )}
                  {!sysvar.visible && <Badge>{m.LOGIC_HIDDEN()}</Badge>}
                </span>
                {sysvar.description && (
                  <span className="text-xs whitespace-pre-line text-muted-foreground">{sysvar.description}</span>
                )}
              </div>
              <Controls>
                {canConfigure && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={m.EDIT_SYSVAR({ name: sysvar.name })}
                    title={m.EDIT()}
                    onClick={() => setEditing(sysvar)}
                  >
                    <SettingsIcon />
                  </Button>
                )}
                {canConfigure && (
                  <OptionCheckbox
                    label={m.LOGIC_VISIBLE()}
                    name={sysvar.name}
                    checked={sysvar.visible}
                    onChange={(value) =>
                      action.mutate(
                        { type: 'setLogicOption', id: sysvar.id, option: 'visible', value },
                        { onError: (error) => showToast(errorText(error, m.CHANGE_FAILED)) },
                      )
                    }
                  />
                )}
                <SysvarControl
                  sysvar={sysvar}
                  onSet={(value) =>
                    action.mutate(
                      { type: 'setSysvar', id: sysvar.id, value },
                      { onError: (error) => showToast(`${m.SET_FAILED()}: ${error.message}`) },
                    )
                  }
                />
              </Controls>
            </Item>
          ))}
      </List>
      {creating && <NewSysvarDialog onClose={() => setCreating(false)} />}
      {editing && <NewSysvarDialog sysvar={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title={m.DELETE_NAMED({ name: deleting.name })}
          confirmLabel={m.DELETE()}
          destructive
          busy={change.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() =>
            runChange({ type: 'deleteSysvar', id: deleting.id }, m.DELETED_OBJECT(), () => setDeleting(null))
          }
        >
          <p>{m.DELETE_SYSVAR_CONFIRM({ name: deleting.name })}</p>
        </ConfirmDialog>
      )}
    </Container>
  );
};
