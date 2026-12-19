import { Sparkles } from 'lucide-react';
import { toLocalDateKey } from '../utils/calendarUtils';
import { quoteForDate } from '../utils/dailyQuotes';

export default function DailyQuote({ date = new Date(), compact = false }) {
  const quoteDate = date instanceof Date ? date : new Date(date);
  const dateKey = toLocalDateKey(quoteDate);
  const { quote } = quoteForDate(quoteDate);
  const dateLabel = quoteDate.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <article className={`daily-quote-card ${compact ? 'daily-quote-compact' : ''}`} aria-label={`Daily quote for ${dateLabel}`}>
      <span className="quote-orbit quote-orbit-one" aria-hidden="true" />
      <span className="quote-orbit quote-orbit-two" aria-hidden="true" />
      <span className="quote-spark quote-spark-one" aria-hidden="true">✦</span>
      <span className="quote-spark quote-spark-two" aria-hidden="true">✳</span>
      <div className="quote-card-heading"><span className="quote-kicker"><Sparkles size={13} /> A THOUGHT TO CARRY</span><span className="quote-date">{dateLabel}</span></div>
      <span className="quote-mark" aria-hidden="true">“</span>
      <blockquote key={dateKey} className="quote-copy">{quote}</blockquote>
      <div className="quote-card-footer"><span className="quote-footer-pip" /> A SMALL NOTE FOR YOUR DAY <span className="quote-footer-line" /></div>
    </article>
  );
}
