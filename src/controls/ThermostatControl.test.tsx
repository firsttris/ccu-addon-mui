import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '../contexts/ThemeContext';
import { renderWithTheme } from '../test/render';
import type { Channel } from '../types/types';

const setDataPoint = vi.fn();
vi.mock('../queries', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../queries')>()),
  useParamset: () => ({ data: undefined }),
  useSetDataPoint: () => setDataPoint,
  useWeekProfile: () => ({ data: undefined }),
  useDevices: () => ({ data: undefined }),
}));
vi.mock('./ThermostatControl/profile/WeekProfileSheet', () => ({ WeekProfileSheet: () => null }));
vi.mock('../components/DeviceImage', () => ({
  DeviceImage: () => null,
  useDeviceImage: () => undefined,
  useDeviceImages: () => ({ isPending: false }),
}));

const { ThermostatControl } = await import('./ThermostatControl');

const channel = (type: string, interfaceName: string, datapoints: Record<string, unknown>) =>
  ({ id: 1, name: 'Bad', address: 'A:1', interfaceName, type, datapoints }) as Channel;

const boost = /Boost/;

describe('ThermostatControl', () => {
  it('offers boost on an HmIP wall thermostat too, as the WebUI', () => {
    renderWithTheme(
      <ThermostatControl
        channel={channel('HEATING_CLIMATECONTROL_TRANSCEIVER', 'HmIP-RF', {
          SET_POINT_TEMPERATURE: 21,
          ACTUAL_TEMPERATURE: 20,
          SET_POINT_MODE: 0,
          BOOST_MODE: false,
        })}
      />,
    );
    expect(screen.getByRole('button', { name: boost })).toBeTruthy();
  });

  it('shows the holiday mode instead of "Auto"', () => {
    renderWithTheme(
      <ThermostatControl
        channel={channel('HEATING_CLIMATECONTROL_TRANSCEIVER', 'HmIP-RF', {
          SET_POINT_TEMPERATURE: 17,
          ACTUAL_TEMPERATURE: 20,
          SET_POINT_MODE: 2,
          BOOST_MODE: false,
        })}
      />,
    );
    expect(screen.getByText(/^(Urlaub|Holiday)$/)).toBeTruthy();
  });

  it('sets comfort and lowering temperature on BidCos thermostats', () => {
    setDataPoint.mockClear();
    renderWithTheme(
      <ThermostatControl
        channel={channel('CLIMATECONTROL_RT_TRANSCEIVER', 'BidCos-RF', {
          SET_TEMPERATURE: 21,
          ACTUAL_TEMPERATURE: 20,
          CONTROL_MODE: 0,
          BOOST_MODE: false,
          COMFORT_MODE: false,
          LOWERING_MODE: false,
        })}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /^(Komforttemperatur|Comfort temperature)$/ }));
    fireEvent.click(screen.getByRole('button', { name: /^(Eco-Temperatur|Reduction temperature)$/ }));
    expect(setDataPoint.mock.calls.map((c) => c[2])).toEqual(['COMFORT_MODE', 'LOWERING_MODE']);
  });

  it('steps the target temperature with the arrow keys on the dial', () => {
    renderWithTheme(
      <ThermostatControl
        channel={channel('HEATING_CLIMATECONTROL_TRANSCEIVER', 'HmIP-RF', {
          SET_POINT_TEMPERATURE: 21,
          ACTUAL_TEMPERATURE: 20,
          SET_POINT_MODE: 0,
          BOOST_MODE: false,
        })}
      />,
    );
    const dial = screen.getByRole('slider');
    fireEvent.keyDown(dial, { key: 'ArrowUp' });
    expect(dial.getAttribute('aria-valuenow')).toBe('21.5');
    fireEvent.keyDown(dial, { key: 'ArrowDown' });
    fireEvent.keyDown(dial, { key: 'ArrowDown' });
    expect(dial.getAttribute('aria-valuenow')).toBe('20.5');
  });

  it('shows no boost where the device has none', () => {
    renderWithTheme(
      <ThermostatControl
        channel={channel('HEATING_CLIMATECONTROL_TRANSCEIVER', 'HmIP-RF', {
          SET_POINT_TEMPERATURE: 21,
          ACTUAL_TEMPERATURE: 20,
          SET_POINT_MODE: 0,
        })}
      />,
    );
    expect(screen.queryByRole('button', { name: boost })).toBeNull();
  });

  // ReGa has no value (null) or 0 for a thermostat that never reported
  it.each([null, 0])('shows no temperature instead of 0.0 °C when the CCU has %s', (value) => {
    setDataPoint.mockClear();
    const { container } = renderWithTheme(
      <ThermostatControl
        channel={channel('HEATING_CLIMATECONTROL_TRANSCEIVER', 'HmIP-RF', {
          SET_POINT_TEMPERATURE: value,
          ACTUAL_TEMPERATURE: value,
          SET_POINT_MODE: value,
          BOOST_MODE: false,
        })}
      />,
    );
    expect(container.textContent).not.toMatch(/0[.,]0|NaN/);
    expect(screen.getAllByText('–')).toHaveLength(2);
    expect(screen.queryByText(/^(Aus|Off)$/)).toBeNull();
    const warmer = screen.getByRole('button', { name: /(erhöhen|increase|warmer|wärmer)/i }) as HTMLButtonElement;
    expect(warmer.disabled).toBe(true);
    // The dial still sets one
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowUp' });
    expect(container.textContent).toMatch(/5[.,]5/);
  });

  it('shows a room at 0 °C when the target is known', () => {
    const { container } = renderWithTheme(
      <ThermostatControl
        channel={channel('HEATING_CLIMATECONTROL_TRANSCEIVER', 'HmIP-RF', {
          SET_POINT_TEMPERATURE: 5,
          ACTUAL_TEMPERATURE: 0,
          SET_POINT_MODE: 1,
          BOOST_MODE: false,
        })}
      />,
    );
    expect(container.textContent).toMatch(/0[.,]0°/);
  });

  it('takes a BidCos thermostat without values for one', () => {
    renderWithTheme(
      <ThermostatControl
        channel={channel('CLIMATECONTROL_RT_TRANSCEIVER', 'BidCos-RF', {
          SET_TEMPERATURE: null,
          ACTUAL_TEMPERATURE: null,
          BOOST_MODE: false,
          COMFORT_MODE: false,
          LOWERING_MODE: false,
        })}
      />,
    );
    expect(screen.getByRole('button', { name: /(Komfort|Comfort)/ })).toBeTruthy();
  });

  // Setting a temperature shows it at once (optimistic), the device's first
  // measurement comes later
  it('keeps the room temperature unknown after setting the first target', () => {
    const at = (target: number, actual: number) => (
      <ThemeProvider>
        <ThermostatControl
          channel={channel('HEATING_CLIMATECONTROL_TRANSCEIVER', 'HmIP-RF', {
            SET_POINT_TEMPERATURE: target,
            ACTUAL_TEMPERATURE: actual,
            SET_POINT_MODE: 1,
            BOOST_MODE: false,
          })}
        />
      </ThemeProvider>
    );
    const { container, rerender } = render(at(0, 0));
    rerender(at(21, 0));
    expect(container.textContent).toMatch(/21[.,]0/);
    expect(container.textContent).not.toMatch(/(^|\D)0[.,]0/);
    rerender(at(21, 19.5));
    expect(container.textContent).toMatch(/19[.,]5°/);
    rerender(at(21, 0));
    expect(container.textContent).toMatch(/\D0[.,]0°/);
  });

  // MANU_MODE needs a temperature
  it('offers no manual mode on a BidCos thermostat without a temperature to hold', () => {
    setDataPoint.mockClear();
    renderWithTheme(
      <ThermostatControl
        channel={channel('CLIMATECONTROL_RT_TRANSCEIVER', 'BidCos-RF', {
          SET_TEMPERATURE: null,
          ACTUAL_TEMPERATURE: null,
          CONTROL_MODE: null,
          BOOST_MODE: false,
        })}
      />,
    );
    const mode = () => screen.getByRole('button', { name: /^(Automatik|Automatic|Auto)/ }) as HTMLButtonElement;
    expect(mode().disabled).toBe(true);
    // Once a temperature is chosen there is one
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowUp' });
    expect(mode().disabled).toBe(false);
    fireEvent.click(mode());
    expect(setDataPoint).toHaveBeenCalledWith('BidCos-RF', 'A:1', 'MANU_MODE', 5.5);
  });

  // An arc of no length still shows as a dot: its ends are round
  it('marks no target on the dial while it is unknown', () => {
    renderWithTheme(
      <ThermostatControl
        channel={channel('HEATING_CLIMATECONTROL_TRANSCEIVER', 'HmIP-RF', {
          SET_POINT_TEMPERATURE: null,
          ACTUAL_TEMPERATURE: null,
          SET_POINT_MODE: null,
          BOOST_MODE: true,
        })}
      />,
    );
    expect(screen.getByRole('slider').querySelectorAll('[stroke="#FF7043"], [fill="#FF7043"]')).toHaveLength(0);
  });
});
