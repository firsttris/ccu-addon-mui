import { useId } from 'react';
import { RADIUS, CENTER_X, CENTER_Y, ROTATE_ANGLE, DEFAULT_RANGE, STEP, type TemperatureRange } from './constants';
import { createArcPath, polarToCartesian } from './utils';
import { useTemperatureConversion } from './hooks/useTemperatureConversion';
import { useDragInteraction } from './hooks/useDragInteraction';
import { useEffects } from '../../contexts/EffectsContext';
import { m } from '../../paraglide/messages';

interface ThermostatDialProps {
  label: string;
  // undefined: the CCU has no value, no dot is shown
  currentTemperature: number | undefined;
  localTarget: number | undefined;
  // Color of the target (by temperature, orange while boosting)
  color: string;
  currentColor: string;
  // Heating demand or boost: the glow breathes
  demand: boolean;
  onTemperatureChange: (temp: number) => void;
  onInteractionEnd: (temp: number) => void;
  // The device's range (TEMPERATURE_MINIMUM/MAXIMUM)
  range?: TemperatureRange;
}

// The arc: target temperature (thick, draggable), actual temperature (thin
// arc with a dot), and the way still to go between them (translucent).
export const ThermostatDial: React.FC<ThermostatDialProps> = ({
  label,
  currentTemperature,
  localTarget,
  color,
  currentColor,
  demand,
  onTemperatureChange,
  onInteractionEnd,
  range = DEFAULT_RANGE,
}) => {
  const glowId = useId();
  const effects = useEffects();
  // An unknown target can still be set: turning starts at the minimum
  const target = localTarget ?? range.min;
  const { tempToAngle } = useTemperatureConversion(range);
  const { isDragging, svgRef, handlePointerDown, handlePointerMove, handlePointerUp } = useDragInteraction({
    onTemperatureChange,
    onInteractionEnd,
    range,
  });

  const currentAngle = tempToAngle(currentTemperature ?? range.min);
  const targetAngle = tempToAngle(target);
  const minAngle = Math.min(currentAngle, targetAngle);

  const backgroundPath = createArcPath(CENTER_X, CENTER_Y, RADIUS, 0, 270);
  const currentPath = createArcPath(CENTER_X, CENTER_Y, RADIUS, 0, Math.max(currentAngle, 0.01));
  const targetPathSolid = createArcPath(CENTER_X, CENTER_Y, RADIUS, 0, Math.max(minAngle, 0.01));
  const targetPathDiff = createArcPath(CENTER_X, CENTER_Y, RADIUS, currentAngle, targetAngle);
  const currentHandle = polarToCartesian(CENTER_X, CENTER_Y, RADIUS, currentAngle);
  const targetHandle = polarToCartesian(CENTER_X, CENTER_Y, RADIUS, targetAngle);
  const width = isDragging ? 22 : 18;

  // A slider is operated with the keys too (WAI-ARIA slider pattern): the
  // arrows step like the buttons, Home and End go to the ends of the range
  const onKeyDown = (event: React.KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowUp: target + STEP,
      ArrowRight: target + STEP,
      ArrowDown: target - STEP,
      ArrowLeft: target - STEP,
      Home: range.min,
      End: range.max,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const temp = Math.min(range.max, Math.max(range.min, keys[event.key]));
    onTemperatureChange(temp);
    onInteractionEnd(temp);
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 260 260"
      tabIndex={0}
      // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the dial is drawn, an svg is the slider
      role="slider"
      aria-label={`${m.TARGET_TEMPERATURE()} ${label}`}
      aria-valuemin={range.min}
      aria-valuemax={range.max}
      aria-valuenow={target}
      aria-valuetext={localTarget === undefined ? '–' : undefined}
      className={`absolute inset-0 size-full touch-none overflow-visible select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={onKeyDown}
    >
      <defs>
        <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={7 * Math.max(effects.k, 0.2)} />
        </filter>
      </defs>
      <g transform={`rotate(${ROTATE_ANGLE} ${CENTER_X} ${CENTER_Y})`}>
        <path d={backgroundPath} className="fill-none stroke-muted [stroke-linecap:round]" strokeWidth={18} />
        {effects.on && localTarget !== undefined && (
          <g className={demand ? 'fx-breathe' : undefined}>
            <path
              d={targetPathSolid}
              className="fill-none [stroke-linecap:round]"
              stroke={color}
              strokeWidth={18}
              filter={`url(#${glowId})`}
              opacity={Math.min(1, 0.55 * effects.k)}
            />
          </g>
        )}
        <path
          d={currentPath}
          className="fill-none [stroke-linecap:round]"
          stroke={currentColor}
          strokeWidth={5}
          opacity={0.5}
        />
        {/* Even without a length its round ends would show as a dot */}
        {localTarget !== undefined && (
          <path
            d={targetPathSolid}
            className="fill-none [stroke-linecap:round] transition-[stroke,stroke-width] duration-300"
            stroke={color}
            strokeWidth={width}
          />
        )}
        {targetAngle > currentAngle && (
          <path
            d={targetPathDiff}
            className="fill-none [stroke-linecap:round] transition-[stroke,stroke-width] duration-300"
            stroke={color}
            strokeWidth={width}
            opacity={0.4}
          />
        )}
        {currentTemperature !== undefined && (
          <circle
            cx={currentHandle.x}
            cy={currentHandle.y}
            r={5.5}
            fill={currentColor}
            className="stroke-background [stroke-width:2.5] pointer-events-none"
          />
        )}
        {effects.on && localTarget !== undefined && (
          <circle
            cx={targetHandle.x}
            cy={targetHandle.y}
            r={isDragging ? 26 : 18}
            fill={color}
            opacity={Math.min(1, (isDragging ? 0.35 : 0.14) * effects.k)}
            className="pointer-events-none transition-[r,opacity] duration-200"
          />
        )}
        {localTarget !== undefined && (
          <circle
            cx={targetHandle.x}
            cy={targetHandle.y}
            r={isDragging ? 14 : 11}
            fill={color}
            className="stroke-white [stroke-width:3.5] transition-[r] duration-200"
          />
        )}
      </g>
    </svg>
  );
};
