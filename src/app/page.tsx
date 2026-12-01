import Hero from '@/components/Hero';
import ExperimentBriefing from '@/components/ExperimentBriefing';
import LaunchpadSection from '@/components/LaunchpadSection';
import DesignFactorsPart1 from '@/components/DesignFactorsPart1';
import DesignFactorsPart2 from '@/components/DesignFactorsPart2';
import ComparativeInsights from '@/components/ComparativeInsights';
import CaseStudyDrawer from '@/components/CaseStudyDrawer';
import PageNavigator from '@/components/PageNavigator';

export default function Page() {
  return (
    <main className="min-w-0 bg-[#F8F7F4] text-[#23262F]">
      <Hero />
      <ExperimentBriefing />
      <LaunchpadSection />
      <DesignFactorsPart1 />
      <DesignFactorsPart2 />
      <ComparativeInsights />
      <footer className="border-t border-[#23262F]/10 px-4 py-10 text-center font-mono text-[11px] text-[#23262F]/80 sm:px-8">
        PulseScope • Open-science HCI studio • Pilot stimulus for research use
      </footer>
      <CaseStudyDrawer />
      <PageNavigator />
    </main>
  );
}