function StatsCards({ stats }) {
  const cards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      accent: 'border-l-slate-700',
      valueColor: 'text-slate-900',
    },
    {
      label: 'Pending',
      value: stats.pending,
      accent: 'border-l-indigo-500',
      valueColor: 'text-indigo-600',
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      accent: 'border-l-amber-500',
      valueColor: 'text-amber-600',
    },
    {
      label: 'Completed',
      value: stats.completed,
      accent: 'border-l-emerald-500',
      valueColor: 'text-emerald-600',
    },
    {
      label: 'High Priority',
      value: stats.highPriority,
      accent: 'border-l-rose-500',
      valueColor: 'text-rose-600',
    },
  ];

  return (
    <section aria-label="Task statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-xl border border-slate-200 border-l-4 ${card.accent} bg-white p-4 shadow-xs`}
        >
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {card.label}
          </p>
          <p className={`mt-2 text-2xl font-bold ${card.valueColor}`}>{card.value}</p>
        </div>
      ))}
    </section>
  );
}

export default StatsCards;
