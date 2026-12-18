export default function PageHeader({ title, crumb, children }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        <div className="crumbs">
          <span>Dashboard</span>
          <span className="crumb-dot" />
          <span className="muted">{crumb || title}</span>
        </div>
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}
