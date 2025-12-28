 import HeroSection from '../components/sections/HeroSection';
import StatsSection from '../components/sections/StatsSection';
import InstitutionsSection from '../components/sections/InstitutionsSection';
import FeaturedResearch from '../components/sections/FeaturedResearch';
import NeuralNetwork from '../components/ui/NeuralNetwork';

const Home = () => {
  return (
    <>
      <div className="relative min-h-screen">
        <NeuralNetwork />
        <HeroSection />
      </div>
      <StatsSection />
      <InstitutionsSection />
      <FeaturedResearch />
    </>
  );
};

export default Home;

