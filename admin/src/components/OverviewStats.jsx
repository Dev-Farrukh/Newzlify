import { useNavigate } from 'react-router-dom';
import { LuBriefcase, LuLayers, LuStar, LuTrophy } from 'react-icons/lu';

const OverviewStats = ({
  combinedOverview,
  opportunitiesOverview,
  hackathonsOverview,
  activePath,
  loading = false,
}) => {
  const navigate = useNavigate();

  const oppCats = opportunitiesOverview.byCategory || {};
  const jobsCount = oppCats.Job || 0;
  const internshipsCount = oppCats.Internship || 0;
  const otherOppCount = Math.max(
    0,
    opportunitiesOverview.total - jobsCount - internshipsCount
  );

  const hackCats = hackathonsOverview.byCategory || {};
  const hackathonsCount = hackCats.Hackathon || 0;
  const competitionsCount = hackCats.Competition || 0;

  const draftOrClosed = combinedOverview.draft + combinedOverview.closed;
  const avgScore = Math.round(combinedOverview.avgMatchScore || 0);

  const scopedOverview =
    activePath === '/jobs'
      ? opportunitiesOverview
      : activePath === '/hackathons'
        ? hackathonsOverview
        : combinedOverview;

  const cards = [
    {
      label: 'Total Listings',
      value: combinedOverview.total,
      meta: `${combinedOverview.active} active · ${combinedOverview.upcoming} upcoming · ${draftOrClosed} draft/closed`,
      icon: LuLayers,
      iconClass: 'bg-[#EEF0FA] text-[#4F46E5]',
      to: '/',
    },
    {
      label: 'Job Opportunities',
      value: opportunitiesOverview.total,
      meta: `${jobsCount} jobs · ${internshipsCount} internships · ${otherOppCount} other`,
      icon: LuBriefcase,
      iconClass: 'bg-[#ECFEFF] text-[#0E7490]',
      to: '/jobs',
    },
    {
      label: 'Hackathons & Events',
      value: hackathonsOverview.total,
      meta:
        competitionsCount > 0
          ? `${hackathonsCount} hackathons · ${competitionsCount} competitions`
          : `${hackathonsOverview.active} active · ${hackathonsOverview.featured} featured`,
      icon: LuTrophy,
      iconClass: 'bg-[#EEF0FF] text-[#5B4DF5]',
      to: '/hackathons',
    },
    {
      label: 'Featured Listings',
      value: combinedOverview.featured,
      meta: `${combinedOverview.closingSoon} closing soon · ${avgScore}% avg match`,
      icon: LuStar,
      iconClass: 'bg-[#FEF3C7] text-[#B45309]',
      to: '/featured',
    },
  ];

  const modeEntries = Object.entries(scopedOverview.byMode || {});

  return (
    <section className="space-y-2.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {cards.map((card) => {
          const Icon = card.icon;
          const isCurrent = activePath === card.to;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => navigate(card.to)}
              className={`text-left rounded-[20px] bg-white p-4 transition-all cursor-pointer ${
                isCurrent
                  ? 'border-[1.5px] border-[#5B4DF5] shadow-[0_8px_28px_-10px_rgba(91,77,245,0.18)]'
                  : 'border border-[#E7E9F2] shadow-[0_4px_16px_-6px_rgba(15,23,42,0.04)] hover:border-[#CFD4E6]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-[#6B7280]">{card.label}</span>
                <span
                  className={`w-8 h-8 rounded-[10px] flex items-center justify-center ${card.iconClass}`}
                >
                  <Icon size={15} />
                </span>
              </div>
              <p className="mt-2 text-[26px] font-bold tracking-[-0.03em] text-[#14141F] leading-none">
                {loading ? '—' : card.value}
              </p>
              <p className="mt-2 text-[11.5px] text-[#6B7280] truncate">{card.meta}</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-[16px] bg-white border border-[#E7E9F2] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#52525B]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-semibold text-[#14141F]">
            {activePath === '/jobs'
              ? 'Opportunities Metrics:'
              : activePath === '/hackathons'
                ? 'Hackathons Metrics:'
                : 'Combined Metrics:'}
          </span>
          <span>
            <strong className="text-[#059669]">{scopedOverview.active}</strong> active
          </span>
          <span>
            <strong className="text-[#5B4DF5]">{scopedOverview.upcoming}</strong> upcoming
          </span>
          <span>
            <strong className="text-[#B45309]">{scopedOverview.draft}</strong> draft
          </span>
          <span>
            <strong className="text-[#6B7280]">{scopedOverview.closed}</strong> closed
          </span>
          <span>
            <strong className="text-[#14141F]">{scopedOverview.closingSoon}</strong> closing soon
          </span>
          <span>
            Avg match:{' '}
            <strong className="text-[#5B4DF5]">
              {Math.round(scopedOverview.avgMatchScore || 0)}%
            </strong>
          </span>
        </div>

        {modeEntries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {modeEntries.map(([mode, count]) => (
              <span
                key={mode}
                className="px-2.5 py-0.5 rounded-full bg-[#FAFBFD] border border-[#E7E9F2] text-[11px] font-medium text-[#52525B]"
              >
                {mode}: <strong className="text-[#14141F]">{count}</strong>
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default OverviewStats;
