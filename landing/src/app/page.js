import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Category from '@/components/Category';
import Gap from '@/components/Gap';
import How from '@/components/How';
import Layers from '@/components/Layers';
import Platform from '@/components/Platform';
import Integrations from '@/components/Integrations';
import Roles from '@/components/Roles';
import UseCases from '@/components/UseCases';
import Outcomes from '@/components/Outcomes';
import Implementation from '@/components/Implementation';
import SecurityArchitecture from '@/components/SecurityArchitecture';
import ComplianceAssurance from '@/components/ComplianceAssurance';
import DecisionHistory from '@/components/DecisionHistory';
import EvaluationInterface from '@/components/EvaluationInterface';
import CommercialModel from '@/components/CommercialModel';

export default function Home() {
  return (
    <>
      <Nav />
      <Hero />
      <Category />
      <Gap />
      <How />
      <Layers />
      <Platform />
      <Integrations />
      <Roles />
      <UseCases />
      <Outcomes />
      <Implementation />
      <SecurityArchitecture />
      <ComplianceAssurance />
      <DecisionHistory />
      <EvaluationInterface />
      <CommercialModel />
    </>
  );
}
