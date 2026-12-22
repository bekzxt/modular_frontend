import { MemberPanel } from './MemberPanel';
import { StaffTableSection } from './StaffTableSection';

// Two containers with their own subscriptions: loading the assessment
// of one person must not re-render a table with thousands of rows.
export function StaffPage() {
  return (
    <div className="page">
      <StaffTableSection />
      <MemberPanel />
    </div>
  );
}
