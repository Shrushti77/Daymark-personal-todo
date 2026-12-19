const QUOTES = [
  'Consistency is choosing the next small thing, even when no one is counting.',
  'Growth often begins as a quieter answer to an old habit.',
  'Focus is giving one worthwhile thing the room it needs.',
  'Patience lets good work take the time it actually takes.',
  'Discipline is a promise you keep in ordinary moments.',
  'You can begin again without making a ceremony of it.',
  'Rest protects the part of you that does the work.',
  'Small steps make a path before they make a story.',
  'A gentle pace can still carry you somewhere meaningful.',
  'Confidence grows each time you meet yourself where you are.',
  'Leave space between effort and expectation.',
  'A habit becomes sturdy one unremarkable day at a time.',
  'You do not need to finish everything to honor your effort.',
  'Return to the task, not to the pressure around it.',
  'Attention is a way of saying this moment matters.',
  'Progress can be quiet and still be real.',
  'Choose a rhythm you can live with, not only admire.',
  'The pause is part of the practice.',
  'Some days the brave thing is to make the list shorter.',
  'Make room for work that feels like your own.',
  'What you repeat gently can outlast what you force.',
  'One clear decision can soften an entire day.',
  'You are allowed to learn at the speed of your life.',
  'A thoughtful boundary gives your focus somewhere to land.',
  'Begin with what is possible, then let possible expand.',
  'Consistency is less about streaks and more about returning.',
  'Your attention is precious; spend it with care.',
  'There is strength in finishing one small thing well.',
  'Growth is often a series of quiet adjustments.',
  'Let the next step be useful, not impressive.',
  'You can trust a slow process that keeps moving.',
  'The work gets lighter when it has a place to rest.',
  'Take your time seriously, and yourself kindly.',
  'Progress asks for presence, not perfection.',
  'A good day can begin with an honest pause.',
  'Discipline can sound like a calm, clear yes.',
  'Every healthy habit begins as a small act of care.',
  'It is enough to be here for the next minute.',
  'Patience is progress without the hurry.',
  'Protect the energy you need to begin again.',
  'Less pressure leaves more room for good work.',
  'Focus grows when you choose what can wait.',
  'You are building trust with every kept promise.',
  'A softer plan can still be a strong plan.',
  'Let today be a place to practice, not prove.',
  'Your pace is information, not a verdict.',
  'The smallest repeatable action is a generous starting point.',
  'You can pause without giving up your direction.',
  'Choose a task that makes tomorrow feel lighter.',
  'Good habits grow best in lives with breathing room.',
  'It is possible to be ambitious and kind to yourself.',
  'Each return is part of the progress.',
  'What matters can be done without rushing.',
  'Give your best attention to one thing at a time.',
  'Clarity arrives when you leave room to notice.',
  'Doing enough is still doing something worth respecting.',
  'Let rest be a choice, not a reward you must earn.',
  'One steady step can change the shape of a week.',
  'Make a plan that has kindness built into it.',
  'Your future is shaped by what you repeat, not what you regret.',
  'Showing up gently is still showing up.',
];

const DAY_STEP = 23;
const DAY_OFFSET = 17;
const mod = (value, divisor) => ((value % divisor) + divisor) % divisor;

export function quoteForDate(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  const dayOrdinal = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  const index = mod(dayOrdinal * DAY_STEP + DAY_OFFSET, QUOTES.length);
  return { quote: QUOTES[index], index, total: QUOTES.length };
}

export const DAILY_QUOTE_COUNT = QUOTES.length;
