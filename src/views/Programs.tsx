import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import PlayIcon from '~icons/lucide/play';
import PlusIcon from '~icons/lucide/plus';
import SettingsIcon from '~icons/lucide/sliders-horizontal';
import TerminalIcon from '~icons/lucide/square-terminal';
import { Button } from '../components/ui/button';
import { usePageTitle } from '../contexts/PageTitleContext';
import { useToast } from '../contexts/ToastContext';
import { useWebSocketContext } from '../hooks/useWebsocket';
import { m } from '../paraglide/messages';
import { useLogicAction, usePrograms } from '../queries';
import type { LogicAction } from '../queries/logic';
import type { Program } from '../types/types';
import { Badge, Container, Controls, Item, List, Name } from './Logic';
import { ProgramOptionsDialog } from './programs/ProgramOptionsDialog';
import { ScriptTestDialog } from './programs/ScriptTest';

// The name, what differs from the usual, and running it; the settings of the
// WebUI's list (aktiv, bedienbar, sichtbar) are in a dialog
const ProgramItem = ({
  program,
  onRun,
  onOptions,
}: {
  program: Program;
  onRun?: () => void;
  onOptions?: () => void;
}) => (
  <Item className="flex-nowrap">
    <Name className="min-w-0">
      <Link
        to="/program/$programId"
        params={{ programId: String(program.id) }}
        className="underline-offset-4 hover:underline"
      >
        {program.name}
      </Link>
      {!program.active && <Badge>{m.INACTIVE()}</Badge>}
      {!program.visible && <Badge>{m.LOGIC_HIDDEN()}</Badge>}
      {onOptions && !program.operate && <Badge>{m.LOGIC_NOT_OPERATE()}</Badge>}
    </Name>
    <Controls className="shrink-0 flex-nowrap">
      {onOptions && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={m.PRG_OPTIONS({ name: program.name })}
          title={m.PRG_OPTIONS({ name: program.name })}
          onClick={onOptions}
        >
          <SettingsIcon />
        </Button>
      )}
      {onRun && (
        <Button type="button" variant="secondary" aria-label={`${m.RUN()} ${program.name}`} onClick={onRun}>
          <PlayIcon />
          {m.RUN()}
        </Button>
      )}
    </Controls>
  </Item>
);

export const Programs = () => {
  const { showToast } = useToast();
  const { userLevel, elevated } = useWebSocketContext();
  const { data: programs = [], isPending: loading } = usePrograms();
  const action = useLogicAction();
  const isAdmin = userLevel === 'admin';
  const canConfigure = isAdmin && elevated;
  const [testing, setTesting] = useState(false);
  const [showInternal, setShowInternal] = useState(false);
  // By id: the dialog shows the program as the list has it now
  const [optionsOf, setOptionsOf] = useState<number>();
  const internalCount = programs.filter((p) => p.internal).length;
  const withOptions = canConfigure && programs.find((p) => p.id === optionsOf);
  usePageTitle(m.PROGRAMS());

  const run = (variables: LogicAction, success?: string) =>
    action.mutate(variables, {
      onSuccess: () => success && showToast(success, 'info'),
      onError: (error) => showToast(`${m.SET_FAILED()}: ${error.message}`),
    });

  return (
    <Container>
      {canConfigure && (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setTesting(true)}>
            <TerminalIcon />
            {m.SCRIPT_TEST()}
          </Button>
          <Button variant="outline" asChild>
            <Link to="/program/$programId" params={{ programId: 'new' }}>
              <PlusIcon />
              {m.NEW_PROGRAM()}
            </Link>
          </Button>
        </div>
      )}
      {testing && <ScriptTestDialog onDone={() => setTesting(false)} />}
      {isAdmin && internalCount > 0 && (
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={showInternal} onChange={(e) => setShowInternal(e.target.checked)} />
          {m.PRG_SHOW_INTERNAL({ count: internalCount })}
        </label>
      )}
      <List aria-label={m.PROGRAMS()} loading={loading}>
        {programs
          .filter((p) => (p.visible || isAdmin) && (!p.internal || showInternal))
          .map((program) => (
            <ProgramItem
              key={program.id}
              program={program}
              onRun={
                program.operate || isAdmin
                  ? () => run({ type: 'runProgram', id: program.id }, m.PROGRAM_RUN())
                  : undefined
              }
              onOptions={canConfigure ? () => setOptionsOf(program.id) : undefined}
            />
          ))}
      </List>
      {withOptions && (
        <ProgramOptionsDialog
          program={withOptions}
          onChange={(variables) => run(variables)}
          onClose={() => setOptionsOf(undefined)}
        />
      )}
    </Container>
  );
};
