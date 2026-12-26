export function Card({ children, className = '' }) {
  return (
    <section
      className={`bg-white rounded-2xl border border-[#E6ECF5] shadow-[0_2px_12px_rgba(15,23,42,0.03)] transition-shadow duration-200 hover:shadow-[0_6px_22px_rgba(15,23,42,0.055)] ${className}`}
    >
      {children}
    </section>
  );
}
