import Link from 'next/link';
import MarketingShell from './MarketingShell';

export default function LegacyRetired() {
  return (
    <MarketingShell>
      <div className="retired-wrap">
        <div className="retired-inner">
          <p className="retired-wordmark">FieldCore</p>
          <p className="retired-message">
            This page is no longer part of the current FieldCore product experience.
          </p>
          <Link href="/" className="btn btn-sand">
            Explore the current FieldCore platform
          </Link>
        </div>
      </div>
    </MarketingShell>
  );
}
