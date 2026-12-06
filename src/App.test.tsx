import { describe, it, vi, beforeEach, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { CATEGORIES } from './components/categories';
import { supabase } from './supabaseClient';
import { SAMPLE_DRUGS } from './matching/sampleDrugs';

vi.mock('./supabaseClient', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
    },
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(supabase.auth.getSession).mockResolvedValue({
    data: { session: null },
    error: null,
  });
});

const category = (label: string) => screen.getByRole('button', { name: label });
const play = () => screen.getByRole('button', { name: 'Play' });

function setup() {
  render(<App />);
  return userEvent.setup();
}

describe('page structure', () => {
  it('has the four category buttons', () => {
    setup();
    CATEGORIES.forEach(({ label }) => expect(category(label)).toBeInTheDocument());
    expect(screen.getAllByRole('button')).toHaveLength(CATEGORIES.length + 2);
  });

  it('starts with the Play button disabled', () => {
    setup();
    expect(play()).toBeDisabled();
  });

  it('starts with no categories selected', () => {
    setup();
    CATEGORIES.forEach(({ label }) =>
      expect(category(label)).toHaveAttribute('aria-pressed', 'false'),
    );
  });
});

describe('category toggling', () => {
  it('selects on click and deselects on second click', async () => {
    const user = setup();
    await user.click(category('Generic Name'));
    expect(category('Generic Name')).toHaveAttribute('aria-pressed', 'true');
    await user.click(category('Generic Name'));
    expect(category('Generic Name')).toHaveAttribute('aria-pressed', 'false');
  });

  it.each(CATEGORIES.map((c) => c.label))(
    '%s toggles independently of the others',
    async (label) => {
      const user = setup();
      await user.click(category(label));
      CATEGORIES.forEach((c) =>
        expect(category(c.label)).toHaveAttribute(
          'aria-pressed',
          String(c.label === label),
        ),
      );
    },
  );
});

describe('Play button enabling', () => {
  it('stays disabled with 1 selected', async () => {
    const user = setup();
    await user.click(category('Generic Name'));
    expect(play()).toBeDisabled();
  });

  it('enables at exactly 2 selected', async () => {
    const user = setup();
    await user.click(category('Generic Name'));
    await user.click(category('Trade Name'));
    expect(play()).toBeEnabled();
  });

  it('stays enabled at 3 and 4 selected', async () => {
    const user = setup();
    await user.click(category('Generic Name'));
    await user.click(category('Trade Name'));
    await user.click(category('Disease treated'));
    expect(play()).toBeEnabled();
    await user.click(category('Pathway targeted'));
    expect(play()).toBeEnabled();
  });

  it('re-disables when deselected back down to 1', async () => {
    const user = setup();
    await user.click(category('Generic Name'));
    await user.click(category('Trade Name'));
    expect(play()).toBeEnabled();
    await user.click(category('Trade Name'));
    expect(play()).toBeDisabled();
  });

  it('works for any pair of categories', async () => {
    const user = setup();
    await user.click(category('Disease treated'));
    await user.click(category('Pathway targeted'));
    expect(play()).toBeEnabled();
  });
});

const quit = () => screen.getByRole('button', { name: 'Quit' });
const card = (key: string) => document.getElementById(`card-${key}`);
const tile = (key: string, i: number) =>
  document.getElementById(`tile-${key}-${i}`) as HTMLElement;

async function startGame(
  user: ReturnType<typeof userEvent.setup>,
  labels: string[] = ['Generic Name', 'Trade Name'],
) {
  for (const label of labels) await user.click(category(label));
  await user.click(play());
}

describe('starting the game', () => {
  it('replaces the menu with the game screen', async () => {
    const user = setup();
    await startGame(user);
    expect(
      screen.queryByRole('heading', { name: 'Pharmacy Matching Game' }),
    ).not.toBeInTheDocument();
    expect(quit()).toBeInTheDocument();
  });

  it('shows one column per selected category and none for the rest', async () => {
    const user = setup();
    await startGame(user, ['Generic Name', 'Trade Name', 'Disease treated']);
    CATEGORIES.forEach(({ key, label }, index) => {
      if (index < 3) {
        expect(card(key)).toBeInTheDocument();
        expect(card(key)).toHaveTextContent(label);
      } else {
        expect(card(key)).not.toBeInTheDocument();
      }
    });
  });

  it.each([2, 3, 4])('creates %i columns when %i are selected', async (count) => {
    const user = setup();
    await startGame(user, CATEGORIES.slice(0, count).map((c) => c.label));
    expect(document.querySelectorAll('.card')).toHaveLength(count);
  });
});

describe('tile grid', () => {
  it('renders five tiles in every column', async () => {
    const user = setup();
    await startGame(user);
    ['generic_name', 'trade_name'].forEach((key) =>
      expect(card(key)!.querySelectorAll('.match_tile')).toHaveLength(5),
    );
  });

  it('gives every tile a unique id', async () => {
    const user = setup();
    await startGame(user, CATEGORIES.map((c) => c.label));
    const ids = Array.from(document.querySelectorAll('.match_tile')).map((el) => el.id);
    expect(ids).toHaveLength(5 + 5 + 4 + 4); //generic, trade, disease, paths
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('tile-generic_name-0');
    expect(ids).toContain('tile-pathway_targeted-3'); //4 paths index
  });

  it('tags each tile with its category and index', async () => {
    const user = setup();
    await startGame(user);
    expect(tile('trade_name', 3)).toHaveAttribute('data-category', 'trade_name');
    expect(tile('trade_name', 3)).toHaveAttribute('data-index', '3');
  });
});

describe('tile selection', () => {
  it('starts with no tiles selected', async () => {
    const user = setup();
    await startGame(user);
    expect(document.querySelectorAll('.match_tile.selected')).toHaveLength(0);
  });

  it('selects on click and deselects on second click', async () => {
    const user = setup();
    await startGame(user);
    await user.click(tile('generic_name', 0));
    expect(tile('generic_name', 0)).toHaveClass('selected');
    await user.click(tile('generic_name', 0));
    expect(tile('generic_name', 0)).not.toHaveClass('selected');
  });

  it('does not affect other tiles in the same or another column', async () => {
    const user = setup();
    await startGame(user);
    await user.click(tile('generic_name', 0));
    expect(tile('generic_name', 1)).not.toHaveClass('selected');
    expect(tile('trade_name', 0)).not.toHaveClass('selected');
  });

  it('allows several tiles to be selected at once', async () => {
    const user = setup();
    await startGame(user);
    await user.click(tile('generic_name', 0));
    await user.click(tile('trade_name', 2));
    expect(document.querySelectorAll('.match_tile.selected')).toHaveLength(2);
  });

    it('replaces the selection when another tile in the same column is clicked', async () => {
    const user = setup();
    await startGame(user);
    await user.click(tile('generic_name', 0));
    await user.click(tile('generic_name', 1));
    expect(tile('generic_name', 0)).not.toHaveClass('selected');
    expect(tile('generic_name', 1)).toHaveClass('selected');
    expect(document.querySelectorAll('.match_tile.selected')).toHaveLength(1);
  });

  it('only replaces the pick in the clicked column, leaving other columns alone', async () => {
    const user = setup();
    await startGame(user);
    await user.click(tile('generic_name', 0));
    await user.click(tile('trade_name', 2));
    await user.click(tile('generic_name', 1));
    expect(tile('generic_name', 0)).not.toHaveClass('selected');
    expect(tile('generic_name', 1)).toHaveClass('selected');
    expect(tile('trade_name', 2)).toHaveClass('selected');
    expect(document.querySelectorAll('.match_tile.selected')).toHaveLength(2);
  });

  it('never has more than one selected tile per column with all four columns', async () => {
    const user = setup();
    await startGame(user, CATEGORIES.map((c) => c.label));
    for (const { key } of CATEGORIES) {
      await user.click(tile(key, 0));
      await user.click(tile(key, 1));
    }
    CATEGORIES.forEach(({ key }) =>
      expect(card(key)!.querySelectorAll('.match_tile.selected')).toHaveLength(1),
    );
    expect(document.querySelectorAll('.match_tile.selected')).toHaveLength(CATEGORIES.length);
  });
});

const check = () => screen.getByRole('button', { name: 'Check' });
const status = () => screen.getByRole('status');
const tileByText = (key: string, text: string) =>
  Array.from(card(key)!.querySelectorAll<HTMLElement>('.match_tile')).find(
    (el) => el.textContent === text,
  )!;

describe('check button', () => {
  it('is shown on the game screen next to Quit', async () => {
    const user = setup();
    await startGame(user);
    expect(check()).toBeInTheDocument();
    expect(check().parentElement).toBe(quit().parentElement);
  });

  it('starts with no message', async () => {
    const user = setup();
    await startGame(user);
    expect(status()).toBeEmptyDOMElement();
  });

  it('asks for a pick in each column when nothing is selected', async () => {
    const user = setup();
    await startGame(user);
    await user.click(check());
    expect(status()).toHaveTextContent('Select one term in each column.');
  });

  it('asks for a pick in each column when only one column has a pick', async () => {
    const user = setup();
    await startGame(user);
    await user.click(tile('generic_name', 0));
    await user.click(check());
    expect(status()).toHaveTextContent('Select one term in each column.');
  });

  it('does not show a result just from selecting tiles', async () => {
    const user = setup();
    await startGame(user);
    const drug = SAMPLE_DRUGS[0];
    await user.click(tileByText('generic_name', drug.generic_name));
    await user.click(tileByText('trade_name', drug.trade_name));
    expect(status()).toBeEmptyDOMElement();
  });

  it('shows "Match!" when a correct pair is selected and Check is pressed', async () => {
    const user = setup();
    await startGame(user);
    const drug = SAMPLE_DRUGS[0];
    await user.click(tileByText('generic_name', drug.generic_name));
    await user.click(tileByText('trade_name', drug.trade_name));
    await user.click(check());
    expect(status()).toHaveTextContent('Match!');
  });

  it('shows "Try again." when a wrong pair is selected and Check is pressed', async () => {
    const user = setup();
    await startGame(user);
    const drug = SAMPLE_DRUGS[0];
    // a trade name that no drug with this generic name has
    const other = SAMPLE_DRUGS.find(
      (d) =>
        !SAMPLE_DRUGS.some(
          (x) => x.generic_name === drug.generic_name && x.trade_name === d.trade_name,
        ),
    )!;
    await user.click(tileByText('generic_name', drug.generic_name));
    await user.click(tileByText('trade_name', other.trade_name));
    await user.click(check());
    expect(status()).toHaveTextContent('Try again.');
  });

  it('clears the message when the game is quit and restarted', async () => {
    const user = setup();
    await startGame(user);
    await user.click(check());
    await user.click(quit());
    await user.click(play());
    expect(status()).toBeEmptyDOMElement();
  });
});

describe('quitting', () => {
  it('returns to the menu', async () => {
    const user = setup();
    await startGame(user);
    await user.click(quit());
    expect(
      screen.getByRole('heading', { name: 'Pharmacy Matching Game' }),
    ).toBeInTheDocument();
  });

  it('keeps the category choices, so Play is still enabled', async () => {
    const user = setup();
    await startGame(user);
    await user.click(quit());
    expect(category('Generic Name')).toHaveAttribute('aria-pressed', 'true');
    expect(category('Trade Name')).toHaveAttribute('aria-pressed', 'true');
    expect(play()).toBeEnabled();
  });

  it('clears tile selections when a new game starts', async () => {
    const user = setup();
    await startGame(user);
    await user.click(tile('generic_name', 0));
    await user.click(quit());
    await user.click(play());
    expect(tile('generic_name', 0)).not.toHaveClass('selected');
  });

  it('shows the new categories after changing the selection', async () => {
    const user = setup();
    await startGame(user);
    await user.click(quit());
    await user.click(category('Disease treated'));
    await user.click(play());
    expect(card('disease_treated')).toBeInTheDocument();
  });
});

//Tests for admin login page section 

const adminLink = () => screen.getByRole('button', { name: 'Admin' });
const back = () => screen.getByRole('button', { name: 'Back' });

describe('admin screen', () => {
  it('shows the Admin link on the menu', () => {
    setup();
    expect(adminLink()).toBeInTheDocument();
  });

  it('replaces the menu with the Admin Login screen when clicked', async () => {
    const user = setup();
    await user.click(adminLink());
    expect(
      screen.queryByRole('heading', { name: 'Pharmacy Matching Game' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Admin Login' }),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
  });

  it('returns to the menu when Back is clicked', async () => {
    const user = setup();
    await user.click(adminLink());
    await user.click(back());
    expect(
      screen.getByRole('heading', { name: 'Pharmacy Matching Game' }),
    ).toBeInTheDocument();
  });

  it('shows the logged-in view after a valid login and logs out cleanly', async () => {
    vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({
      data: {
        user: { id: '1', email: 'admin@pharmacy.edu' } as never,
        session: {} as never,
      },
      error: null,
    });
    vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: null });

    const user = setup();
    await user.click(adminLink());
    await user.type(screen.getByPlaceholderText('Email'), 'admin@pharmacy.edu');
    await user.type(screen.getByPlaceholderText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Log In' }));

    expect(
      await screen.findByText('Logged in as: admin@pharmacy.edu'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Log Out' }));
    expect(await screen.findByText('Logged out.')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
  });
});

describe('admin button across screens', () => {
  it('is shown on both the menu and the game screen', async () => {
    const user = setup();
    expect(adminLink()).toBeInTheDocument();
    await startGame(user);
    expect(adminLink()).toBeInTheDocument();
  });

  it('is the same element on both screens, so it does not move', async () => {
    const user = setup();
    const before = adminLink();
    await startGame(user);
    expect(adminLink()).toBe(before);
  });

  it('leaves the game for the Admin screen when clicked', async () => {
    const user = setup();
    await startGame(user);
    await user.click(adminLink());
    expect(
      screen.getByRole('heading', { name: 'Admin Login' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Quit' })).not.toBeInTheDocument();
  });

  it('is not shown on the Admin screen itself', async () => {
    const user = setup();
    await user.click(adminLink());
    expect(screen.queryByRole('button', { name: 'Admin' })).not.toBeInTheDocument();
  });

  it('starts a fresh game after leaving through Admin', async () => {
    const user = setup();
    await startGame(user);
    await user.click(tile('generic_name', 0));
    await user.click(adminLink());
    await user.click(back());
    await user.click(play());
    expect(tile('generic_name', 0)).not.toHaveClass('selected');
  });
});
