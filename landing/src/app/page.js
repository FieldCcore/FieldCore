import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import WhyFieldCore from '@/components/WhyFieldCore';
import How from '@/components/How';
import Platform from '@/components/Platform';
import WhereItApplies from '@/components/WhereItApplies';
import SecurityTeaser from '@/components/SecurityTeaser';
import EnterpriseAdoption from '@/components/EnterpriseAdoption';
import FAQ from '@/components/FAQ';
import FinalCTA from '@/components/FinalCTA';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <>
      <Nav />
      <Hero />
      <WhyFieldCore />
      <How />
      <Platform />
      <WhereItApplies />
      <SecurityTeaser />
      <EnterpriseAdoption />
      <FAQ />
      <FinalCTA />
      <Footer />
    </>
  );
}
