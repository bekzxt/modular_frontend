interface StaffFiltersProps {
  query: string;
  department: string;
  departments: string[];
  onQueryChange: (value: string) => void;
  onDepartmentChange: (value: string) => void;
}

export function StaffFilters({ query, department, departments, onQueryChange, onDepartmentChange }: StaffFiltersProps) {
  return (
    <div className="filters">
      <input placeholder="Search by name…" value={query} onChange={(e) => onQueryChange(e.target.value)} />
      <select value={department} onChange={(e) => onDepartmentChange(e.target.value)}>
        <option value="all">All departments</option>
        {departments.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
    </div>
  );
}
