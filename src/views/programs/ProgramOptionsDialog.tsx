import { Button } from '../../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import { Switch } from '../../components/ui/switch';
import { m } from '../../paraglide/messages';
import type { LogicAction } from '../../queries/logic';
import type { Program } from '../../types/types';

const OptionSwitch = ({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <label className="flex items-center justify-between gap-4 py-2.5">
    <span className="flex flex-col">
      <span className="text-sm font-medium">{label}</span>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </span>
    <Switch aria-label={label} checked={checked} onCheckedChange={onChange} />
  </label>
);

// The checkboxes of the WebUI's program list (aktiv, bedienbar, sichtbar);
// each applies at once, as there
export const ProgramOptionsDialog = ({
  program: { id, name, active, operate, visible },
  onChange,
  onClose,
}: {
  program: Program;
  onChange: (action: LogicAction) => void;
  onClose: () => void;
}) => (
  <Dialog open onOpenChange={(open) => !open && onClose()}>
    <DialogContent aria-label={m.PRG_OPTIONS({ name })}>
      <DialogHeader>
        <DialogTitle className="wrap-anywhere">{name}</DialogTitle>
        <DialogDescription className="sr-only">{m.PRG_OPTIONS({ name })}</DialogDescription>
      </DialogHeader>
      <div className="flex flex-col divide-y">
        <OptionSwitch
          label={m.ACTIVE()}
          hint={m.PRG_ACTIVE_HINT()}
          checked={active}
          onChange={(value) => onChange({ type: 'setProgramActive', id, active: value })}
        />
        <OptionSwitch
          label={m.PRG_OPERATE()}
          hint={m.PRG_OPERATE_HINT()}
          checked={operate}
          onChange={(value) => onChange({ type: 'setLogicOption', id, option: 'operate', value })}
        />
        <OptionSwitch
          label={m.PRG_VISIBLE()}
          hint={m.PRG_VISIBLE_HINT()}
          checked={visible}
          onChange={(value) => onChange({ type: 'setLogicOption', id, option: 'visible', value })}
        />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          {m.CLOSE()}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
