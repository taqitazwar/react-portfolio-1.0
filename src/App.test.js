import { fireEvent, render, screen } from '@testing-library/react';
import Lounge, { Bartender, CueControls } from './lounge/Lounge';
import { finishTurn, newMatch } from './lounge/match';
import { reply, scenes, topicFor } from './lounge/bartender';
import { artwork } from './lounge/portfolio';
import { cueForPrint, cues, unlockedCues } from './lounge/cues';

test('the complete portfolio still works when WebGL is unavailable', () => {
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  try {
    render(<Lounge />);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('Pool hall unavailable'), expect.any(Error));
    expect(screen.getByText('Taqi Tazwar')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Résumé/ })).toHaveAttribute('href', './Taqi-Tazwar-Resume.pdf');
    fireEvent.click(screen.getByText('Projects'));
    expect(screen.getByText('Wordnet Server')).toBeInTheDocument();
    expect(screen.getByText('CA$30,000+ in revenue')).toBeVisible();
    expect(screen.getByText('CA$10,000 in revenue')).toBeVisible();
    const demos = screen.getAllByRole('link', { name: /on YouTube/ });
    expect(demos).toHaveLength(8);
    for (const link of demos) {
      expect(link.querySelector('img')).toHaveAttribute('src', `./demos/${link.href.split('/').pop()}.webp`);
    }
    expect(screen.getByText(/Second prize/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Community'));
    expect(screen.getByText('Campus food bank')).toBeInTheDocument();
    expect(screen.getByText('CoLab footy tournament')).toBeVisible();
    expect(screen.getByText('TLC Memorial softball')).toBeVisible();
    fireEvent.click(screen.getByText('Experience'));
    expect(screen.getByText('Brand Ambassador')).toBeInTheDocument();
    expect(screen.getByText('CoLab Software')).toBeInTheDocument();
    expect(screen.getByText(/Jan – Dec 2026/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Contact'));
    expect(screen.getByRole('link', { name: /ttazwar@mun\.ca/ })).toHaveAttribute('href', 'mailto:ttazwar@mun.ca');
  } finally {
    log.mockRestore();
  }
});

test('typed questions and follow-ups stay in the conversation and open the right photo', () => {
  const open = jest.fn();
  render(<Bartender score={{ shots: 0, count: 0 }} open={open} />);
  const input = screen.getByRole('textbox');
  fireEvent.change(input, { target: { value: 'Did you roast your manager?' } });
  fireEvent.click(screen.getByLabelText('Send'));
  expect(screen.getByText(/thank-you speech/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Roast my pool game.' }));
  expect(screen.getByText(/Undefeated/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Roast my pool game.' }));
  expect(screen.getByText(/Stop picking the wall/)).toBeInTheDocument();
  expect(screen.queryByText(/Undefeated/)).not.toBeInTheDocument();
  fireEvent.change(input, { target: { value: 'Where’s my package?' } });
  fireEvent.click(screen.getByLabelText('Send'));
  fireEvent.click(screen.getByText('See the photo ↗'));
  expect(open).toHaveBeenCalledWith('gallery', 1);
});

test('questions are optional and only a win offers the Connect team photo', () => {
  const engine = { getPower: () => 82, strike: jest.fn(), reset: jest.fn() };
  const walk = jest.fn();
  const reward = jest.fn();
  const controls = match => <CueControls engine={engine} score={{ ...match, shots: 0 }} reward={reward} walk={walk} />;
  const { rerender } = render(controls(newMatch()));
  fireEvent.click(screen.getByText(/Ask: Outside work/));
  expect(screen.getByText(/easier to park/)).toBeVisible();
  fireEvent.click(screen.getByText('Shoot'));
  expect(engine.strike).toHaveBeenCalledTimes(1);
  const next = finishTurn(newMatch(), 1);
  rerender(controls(next));
  expect(screen.getByText('Taqi…')).toBeDisabled();
  rerender(controls(finishTurn(next, 3)));
  expect(screen.queryByText('See team photo')).not.toBeInTheDocument();
  rerender(controls(finishTurn(newMatch(), 3)));
  fireEvent.click(screen.getByText('See team photo'));
  expect(reward).toHaveBeenCalledTimes(1);
});

test('every chat choice and photo exists, and roasts reflect the current rack', () => {
  for (const scene of Object.values(scenes)) {
    for (const id of scene.next) expect(scenes[id].label || id === 'hello').toBeTruthy();
    if (scene.photo !== undefined) expect(artwork[scene.photo].photo).toBeDefined();
  }
  expect(topicFor('Can I see a résumé?')).toBe('hire');
  expect(topicFor('unrecognized')).toBe('unknown');
  expect(reply('roast', 0, { shots: 2, count: 0 })).toContain('zero balls');
  expect(reply('roast', 0, { shots: 3, count: 2 })).toContain('13 left');
  expect(reply('roast', 0, { shots: 25, won: true })).toContain('cleared');
});

test('viewing the walls unlocks the matching cues, including the résumé and both hackathons', () => {
  expect(cues).toHaveLength(6);
  expect(cueForPrint(9).id).toBe('tide');
  expect(cueForPrint(1).prints).toEqual([1, 2]);
  expect(cueForPrint(2).id).toBe('dragon');
  expect(unlockedCues([1])).toEqual([]);
  expect(unlockedCues([1, 2])).toEqual(['dragon']);
  expect(unlockedCues([9])).toEqual(['tide']);
  expect(unlockedCues([0, 1, 2, 9])).toEqual(['dragon', 'tide', 'storm']);
  expect(artwork[9].photo).toBe('resume');
});
