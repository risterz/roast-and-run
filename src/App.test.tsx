import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

describe('Roast & Run end-to-end UI flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('navigates Welcome -> Home -> Customizer (hot vs iced rules), toggles favorite, and manages empty bag + pastry re-add', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Welcome screen
    await user.click(screen.getByRole('button', { name: /explore today's roast/i }));
    expect(await screen.findByText(/today's bar/i)).toBeInTheDocument();

    // Open hot drink: Honey Oat Flat White (no Ice Level, default $5.50)
    await user.click(screen.getByRole('heading', { name: /honey oat flat white/i }));
    expect(await screen.findByRole('button', { name: /add to bag · \$5\.50/i })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /ice level/i })).not.toBeInTheDocument();

    // Go back to Home and open Iced Brown Sugar Cortado
    await user.click(screen.getByRole('button', { name: /go back/i }));
    await user.click(await screen.findByText(/house favorite/i));

    expect(await screen.findByRole('group', { name: /ice level/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add to bag · \$6\.35/i })).toBeInTheDocument();

    // Select 16 oz (+$0.75 -> $7.10) and toggle favorite heart
    await user.click(screen.getByRole('button', { name: /16 oz/i }));
    expect(screen.getByRole('button', { name: /add to bag · \$7\.10/i })).toBeInTheDocument();

    const favBtn = screen.getByRole('button', { name: /save iced brown sugar cortado to favorites/i });
    expect(favBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(favBtn);
    expect(screen.getByRole('button', { name: /remove iced brown sugar cortado from favorites/i })).toHaveAttribute('aria-pressed', 'true');

    // Add to bag -> Cart
    await user.click(screen.getByRole('button', { name: /add to bag · \$7\.10/i }));
    expect(await screen.findByRole('heading', { name: /your order/i })).toBeInTheDocument();
    expect(screen.getByText(/3 items/i)).toBeInTheDocument();

    // Remove pastry -> pastry upsell appears -> re-add pastry
    await user.click(screen.getByRole('button', { name: /decrease quantity of cardamom morning bun/i }));
    expect(await screen.findByText(/pair with a pastry/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /\+ add/i }));
    expect(screen.queryByText(/pair with a pastry/i)).not.toBeInTheDocument();

    // Remove all 3 items -> honest Empty Bag state -> Browse Today's Bar recovers
    await user.click(screen.getByRole('button', { name: /decrease quantity of cardamom morning bun/i }));
    const cortadoDec = screen.getAllByRole('button', { name: /decrease quantity of iced brown sugar cortado/i });
    await user.click(cortadoDec[0]);
    await user.click(screen.getByRole('button', { name: /decrease quantity of iced brown sugar cortado/i }));
    expect(await screen.findByRole('heading', { name: /your bag is empty/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /browse today's bar/i }));
    expect(await screen.findByText(/today's bar/i)).toBeInTheDocument();
  }, 15_000);

  it('places seeded order ($11.77), advances to Stage 4, confirms pickup (+1 stamp), and updates Passport to 08/10', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /explore today's roast/i }));
    await user.click(await screen.findByRole('button', { name: /open bag, 2 items/i }));

    expect(await screen.findByText('$11.77')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /place pickup order · \$11\.77/i }));

    // Wait for 420ms submission transition to Tracker (#RR-409)
    expect(await screen.findByText(/ORDER #RR-409/i, {}, { timeout: 2500 })).toBeInTheDocument();

    // Advance stages 1 -> 2 -> 3 -> 4 manually
    await user.click(screen.getByRole('button', { name: /advance brew stage/i }));
    await user.click(screen.getByRole('button', { name: /advance brew stage/i }));
    await user.click(screen.getByRole('button', { name: /advance brew stage/i }));

    const confirmBtn = await screen.findByRole('button', {
      name: /confirm counter pickup \(\+1 stamp\)/i,
    });
    await user.click(confirmBtn);

    // Lands on Passport with 08 / 10 STAMPS
    expect(await screen.findByText(/08 \/ 10 STAMPS/i)).toBeInTheDocument();

    // Switching back to Order tab shows honest empty order state
    await user.click(screen.getByRole('button', { name: /^order$/i }));
    expect(await screen.findByText(/no active brew right now/i)).toBeInTheDocument();
  });

  it('opens Store Picker sheet from Home, traps keyboard focus, and restores focus on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /explore today's roast/i }));
    const trigger = await screen.findByRole('button', { name: /change pickup store/i });
    await user.click(trigger);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();

    // Focus moves inside dialog on open
    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });

    // Tabbing repeatedly stays trapped inside dialog
    for (let i = 0; i < 6; i++) {
      await user.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
    await user.tab({ shift: true });
    expect(dialog.contains(document.activeElement)).toBe(true);

    // Escape closes dialog and restores focus to trigger
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(document.activeElement).toBe(trigger);
  });

  it('disables Cart back button while submitting so checkout cannot be orphaned mid-flight', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /explore today's roast/i }));
    await user.click(await screen.findByRole('button', { name: /open bag, 2 items/i }));
    await user.click(await screen.findByRole('button', { name: /place pickup order · \$11\.77/i }));

    const backBtn = screen.getByRole('button', { name: /go back/i });
    expect(backBtn).toBeDisabled();

    expect(await screen.findByText(/ORDER #RR-409/i, {}, { timeout: 2500 })).toBeInTheDocument();
  });
});
