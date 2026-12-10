import type { MilestoneId } from '../types.js';

export interface MilestoneDef {
  id: MilestoneId;
  name: string;
  trigger: string;
  effect: string;
}

/** The 18 base-game milestones. Copies are unlimited (proxies allowed), so only availability matters. */
export const MILESTONES: Record<MilestoneId, MilestoneDef> = {
  first_billboard: { id: 'first_billboard', name: 'First billboard placed', trigger: 'Place a billboard campaign.',
    effect: 'No salaries for marketeers. All your campaigns (this one included) are eternal.' },
  first_train: { id: 'first_train', name: 'First to train someone', trigger: 'Train an employee.',
    effect: '$15 discount on salaries every payday.' },
  first_hire_3: { id: 'first_hire_3', name: 'First to hire 3 people in 1 turn', trigger: 'Recruit 3 or more people in one turn.',
    effect: 'Immediately gain 2 management trainees (to the beach; they may be trained this turn).' },
  first_burger_marketed: { id: 'first_burger_marketed', name: 'First burger marketed', trigger: 'Start a campaign for burgers.',
    effect: '+$5 for every burger sold (not doubled by gardens).' },
  first_pizza_marketed: { id: 'first_pizza_marketed', name: 'First pizza marketed', trigger: 'Start a campaign for pizza.',
    effect: '+$5 for every pizza sold (not doubled by gardens).' },
  first_drink_marketed: { id: 'first_drink_marketed', name: 'First drink marketed', trigger: 'Start a campaign for any drink.',
    effect: '+$5 for every drink sold (not doubled by gardens).' },
  first_errand_boy: { id: 'first_errand_boy', name: 'First errand boy played', trigger: 'Have an errand boy at work.',
    effect: 'All buyers get +1 drink per source; errand boys get 2 identical drinks.' },
  first_cash_20: { id: 'first_cash_20', name: 'First to have $20', trigger: 'Hold $20 or more.',
    effect: 'You may look at the face-down bank reserve cards.' },
  first_burger_produced: { id: 'first_burger_produced', name: 'First burger produced', trigger: 'Produce a burger.',
    effect: 'Gain a burger cook (to the beach).' },
  first_pizza_produced: { id: 'first_pizza_produced', name: 'First pizza produced', trigger: 'Produce a pizza.',
    effect: 'Gain a pizza cook (to the beach).' },
  first_waitress: { id: 'first_waitress', name: 'First waitress played', trigger: 'Have a waitress at work.',
    effect: 'Each waitress earns $5 instead of $3.' },
  first_throw_away: { id: 'first_throw_away', name: 'First to throw away drink/food', trigger: 'Discard food or drinks in cleanup.',
    effect: 'Freezer: keep up to 10 food/drinks in cleanup (from next turn on).' },
  first_lower_prices: { id: 'first_lower_prices', name: 'First to lower prices', trigger: 'Have a pricing or discount manager at work.',
    effect: 'Your unit price is $1 lower for the rest of the game.' },
  first_cart_operator: { id: 'first_cart_operator', name: 'First cart operator played', trigger: 'Have a cart operator at work.',
    effect: 'Cart operators, truck drivers and zeppelin pilots get +1 range.' },
  first_airplane: { id: 'first_airplane', name: 'First airplane campaign', trigger: 'Start an airplane campaign.',
    effect: 'Count 2 extra open slots when deciding turn order.' },
  first_radio: { id: 'first_radio', name: 'First radio campaign', trigger: 'Start a radio campaign.',
    effect: 'Your radios place 2 demand tokens per house.' },
  first_cash_100: { id: 'first_cash_100', name: 'First to have $100', trigger: 'Hold $100 or more at the end of dinnertime.',
    effect: 'From next turn your CEO counts as CFO (+50%). You may not have a CFO.' },
  first_salary_20: { id: 'first_salary_20', name: 'First to pay $20 or more in salaries', trigger: 'Pay $20 or more in salaries in one payday.',
    effect: 'Several trainers may train the same person in one turn.' },
  ketchup: { id: 'ketchup', name: 'Someone sells your demand (Ketchup)', trigger: 'Another chain sells to a house where your campaign created demand.',
    effect: 'From the next dinnertime on, houses rate you at unit price + distance - 1.' },
};

/** The 18 base-game milestones (expansion milestones are listed separately). */
export const MILESTONE_IDS = (Object.keys(MILESTONES) as MilestoneId[]).filter((m) => m !== 'ketchup');
