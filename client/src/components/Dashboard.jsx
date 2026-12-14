import Icon from './Icon.jsx';

const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());

function getInitials(email) {
  return email
    .split('@')[0]
    .split(/[._-]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'O';
}

function formatName(email) {
  const name = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
  return name ? name.replace(/\b\w/g, (letter) => letter.toUpperCase()) : 'there';
}

function ConnectionStatus({ status }) {
  const labels = {
    checking: 'Checking',
    connected: 'Connected',
    disconnected: 'Database offline',
    offline: 'Backend offline',
  };

  return (
    <span className={`connection-state connection-${status}`}>
      <span className="status-dot" />
      {labels[status] || 'Checking'}
    </span>
  );
}

function Dashboard({ user, apiStatus, healthLoading, profileLoading, onRefreshHealth, onRefreshProfile, onCopyEmail, onLogout }) {
  const initials = getInitials(user.email);

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <a className="dashboard-brand" href="#overview" aria-label="Orbit overview">
          <span className="brand-mark" aria-hidden="true"><span>O</span></span>
          <span className="brand-name">orbit<span className="brand-period">.</span></span>
        </a>

        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Workspace navigation">
          <a href="#overview" className="sidebar-nav-item active" aria-current="page">
            <span className="nav-icon"><Icon name="spark" size={18} /></span>
            <span>Overview</span>
            <Icon name="chevron" size={16} className="nav-chevron" />
          </a>
        </nav>

        <div className="sidebar-spacer" />

        <div className="sidebar-status-card">
          <div className="status-card-top"><span className="tiny-orbit"><Icon name="database" size={15} /></span><span className="sidebar-status-caption">LIVE CONNECTION</span></div>
          <ConnectionStatus status={apiStatus} />
          <p>Your profile is served by your Express API.</p>
        </div>

        <div className="sidebar-profile">
          <div className="avatar avatar-small">{initials}</div>
          <div className="sidebar-profile-copy"><strong>{formatName(user.email)}</strong><span>Personal account</span></div>
          <button className="sidebar-logout" type="button" onClick={onLogout} aria-label="Sign out">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={14} /><strong>Overview</strong></div>
          <div className="topbar-actions">
            <span className="date-label">{dateLabel}</span>
            <button className={`icon-button topbar-refresh ${healthLoading ? 'is-spinning' : ''}`} type="button" onClick={onRefreshHealth} disabled={healthLoading} aria-label="Refresh backend status">
              <Icon name="refresh" size={18} />
            </button>
            <button className="avatar avatar-top" type="button" onClick={onLogout} aria-label="Open sign out confirmation">{initials}</button>
          </div>
        </header>

        <main id="overview" className="dashboard-content">
          <section className="welcome-row" aria-labelledby="welcome-title">
            <div>
              <p className="eyebrow">YOUR SPACE, IN SYNC <span className="welcome-spark"><Icon name="spark" size={15} /></span></p>
              <h1 id="welcome-title">Good to see you, {formatName(user.email)}<span className="title-period">.</span></h1>
              <p className="welcome-subtitle">Everything you need for a clear start is right here.</p>
            </div>
            <div className="welcome-date-card"><span className="date-card-icon"><Icon name="spark" size={17} /></span><span><small>YOUR ORBIT TODAY</small><strong>{dateLabel}</strong></span></div>
          </section>

          <section className="hero-profile-card" aria-label="Signed in account">
            <div className="hero-profile-copy">
              <div className="hero-profile-badge"><span className="hero-badge-dot" /> SIGNED IN SECURELY</div>
              <p className="hero-profile-kicker">YOUR ACCOUNT</p>
              <h2>{user.email}</h2>
              <p className="hero-profile-description">Your profile is protected by a verified bearer token and connected to your database.</p>
              <button className="hero-card-action" type="button" onClick={onCopyEmail}>
                <Icon name="copy" size={16} /> Copy email address <Icon name="arrow" size={16} />
              </button>
            </div>
            <div className="hero-profile-art" aria-hidden="true">
              <div className="profile-art-glow" />
              <div className="profile-art-ring ring-one" />
              <div className="profile-art-ring ring-two" />
              <div className="profile-art-orb"><Icon name="user" size={31} /></div>
              <div className="profile-art-spark spark-one"><Icon name="spark" size={16} /></div>
              <div className="profile-art-spark spark-two"><Icon name="spark" size={12} /></div>
              <div className="profile-art-chip"><span className="chip-check"><Icon name="check" size={12} /></span> profile loaded</div>
            </div>
            <div className="hero-card-shine" aria-hidden="true" />
          </section>

          <section className="dashboard-section" aria-labelledby="overview-cards-title">
            <div className="section-heading">
              <div><p className="eyebrow">A CLEAR VIEW</p><h2 id="overview-cards-title">Your overview</h2></div>
              <span className="section-caption">Live account details</span>
            </div>

            <div className="dashboard-grid">
              <article className="dashboard-card profile-detail-card">
                <div className="card-heading-row"><span className="card-icon card-icon-lilac"><Icon name="mail" size={19} /></span><span className="card-overline">PROFILE</span><span className="card-top-dot" /></div>
                <h3>Account details</h3>
                <p className="card-description">Your account details, loaded from the protected profile route.</p>
                <div className="detail-value"><span className="avatar avatar-card">{initials}</span><span className="detail-email">{user.email}</span></div>
                <button className="card-link" type="button" onClick={onCopyEmail}>Copy email <Icon name="arrow" size={15} /></button>
              </article>

              <article className="dashboard-card session-card">
                <div className="card-heading-row"><span className="card-icon card-icon-blue"><Icon name="shield" size={19} /></span><span className="card-overline">SESSION</span><span className="session-live"><span className="status-dot" /> ACTIVE</span></div>
                <h3>Private and protected</h3>
                <p className="card-description">Your one-hour sign-in token is checked by the backend before profile data loads.</p>
                <div className="session-foot"><span><Icon name="lock" size={15} /> Protected profile</span><button className="card-link" type="button" onClick={onRefreshProfile} disabled={profileLoading}>{profileLoading ? 'Checking…' : 'Verify session'}{!profileLoading && <Icon name="arrow" size={15} />}</button></div>
              </article>

              <article className="dashboard-card api-card">
                <div className="card-heading-row"><span className="card-icon card-icon-mint"><Icon name="database" size={19} /></span><span className="card-overline">SERVICE</span><ConnectionStatus status={apiStatus} /></div>
                <h3>Backend connection</h3>
                <p className="card-description">Check that your Express API and Atlas database are ready.</p>
                <div className="service-row"><div className={`service-orb service-${apiStatus}`}><Icon name="database" size={18} /></div><div className="service-copy"><strong>{apiStatus === 'connected' ? 'All systems connected' : apiStatus === 'checking' ? 'Checking your connection' : 'Connection needs attention'}</strong><span>GET /api/health</span></div><button className={`service-refresh ${healthLoading ? 'is-spinning' : ''}`} type="button" onClick={onRefreshHealth} disabled={healthLoading} aria-label="Run backend health check"><Icon name="refresh" size={17} /></button></div>
              </article>
            </div>
          </section>

          <footer className="dashboard-footer"><span><span className="footer-dot" /> Your workspace is private to this session.</span><span>Orbit <i /> MERN workspace</span></footer>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
