import { Film, Sparkles, Building2 } from 'lucide-react';
import BorderGlow from './BorderGlow';

const TABS = [
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'new-releases', label: 'New releases', icon: Sparkles },
  { id: 'cinemas', label: 'Cinemas', icon: Building2 },
];

export default function NavTabs({ activeTab, onChangeTab }) {
  return (
    <nav aria-label="Primary sections" className="mt-4 mb-10">
      <BorderGlow
        borderRadius={999}
        backgroundColor="#141416"
        glowColor="275 95 75"
        glowRadius={28}
        glowIntensity={1.1}
        edgeSensitivity={5}
        coneSpread={35}
        animated={true}
        restingOpacity={0.35}
        colors={['#c084fc', '#f472b6', '#38bdf8']}
        className="w-fit"
      >
        <div className="inline-flex items-center rounded-full p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-medium transition-all duration-200 active:scale-95 cursor-pointer ${
                  isActive
                    ? 'bg-[#262629] text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </BorderGlow>
    </nav>
  );
}
