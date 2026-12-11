interface CertificateCardProps {
  variant: 'sample' | 'official';
  learnerName?: string;
  lessonsCount: number;
  challengesCount: number;
  chaptersCount: number;
  issuedDate?: string;
  verificationCode?: string;
}

export function CertificateCard({
  variant,
  learnerName,
  lessonsCount,
  challengesCount,
  chaptersCount,
  issuedDate,
  verificationCode,
}: CertificateCardProps) {
  const isSample = variant === 'sample';
  const displayName = learnerName?.trim() || (isSample ? 'Your Name Here' : 'LogicLadder Graduate');

  return (
    <article
      className={`cert-card ${isSample ? 'is-sample' : 'is-official'}`}
      aria-label={isSample ? 'Sample certificate preview' : 'Official completion certificate'}
    >
      {/* Decorative orange corner ornaments */}
      <span className="cert-corner cert-corner-tl" aria-hidden="true" />
      <span className="cert-corner cert-corner-tr" aria-hidden="true" />
      <span className="cert-corner cert-corner-bl" aria-hidden="true" />
      <span className="cert-corner cert-corner-br" aria-hidden="true" />

      <div className="cert-inner">
        <div className="cert-top-bar">
          <div className="cert-corner-logo">
            <img
              src="/logicladder-logo.jpg"
              alt="𝓛ogic𝓛ader"
              className="cert-corner-logo-img"
            />
          </div>
          <span className={`cert-status-ribbon ${isSample ? 'is-sample' : ''}`}>
            {isSample ? 'SAMPLE PREVIEW' : 'OFFICIAL CERTIFICATE'}
          </span>
        </div>

        <div className="cert-body">
          <span className="cert-eyebrow">CERTIFICATE OF COMPLETION</span>
          <p className="cert-presented">This proudly certifies that</p>
          <h3 className="cert-recipient">{displayName}</h3>
          <div className="cert-divider-accent" aria-hidden="true" />
          <p className="cert-desc">
            Has completed all <strong>{chaptersCount} modules</strong>,{' '}
            <strong>{lessonsCount} interactive HTML &amp; CSS lessons</strong>, and passed all{' '}
            <strong>{challengesCount} hands-on coding challenges</strong> on{' '}
            <strong>𝓛ogic𝓛ader</strong>.
          </p>
        </div>

        <div className="cert-bottom-bar">
          <div className="cert-sign-block">
            <span className="cert-sign-script">𝓛ogic𝓛ader</span>
            <span className="cert-sign-label">HTML &amp; CSS Learning Studio</span>
          </div>

          <div className="cert-seal-badge" aria-hidden="true">
            <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
              <circle cx="23" cy="23" r="20" fill="#e8714f" />
              <circle cx="23" cy="23" r="15" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3 2" />
              <path
                d="M16.5 23.5L20.8 27.8L29.5 19"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="cert-meta-block">
            <span className="cert-meta-line">
              {issuedDate || new Date().toLocaleDateString()}
            </span>
            <span className="cert-meta-line">
              {isSample
                ? 'Unlock at 100% completion'
                : verificationCode
                  ? `ID: ${verificationCode.slice(0, 12).toUpperCase()}`
                  : 'Made @2026 · Verified'}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
