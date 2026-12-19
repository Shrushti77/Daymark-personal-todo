export default function PageIntro({ eyebrow, title, subtitle, action }) {
  return (
    <section className="page-intro">
      <div><p className="page-eyebrow"><span className="eyebrow-pip" />{eyebrow}</p><h1>{title}</h1><p className="welcome-subtitle">{subtitle}</p></div>
      {action}
    </section>
  );
}
