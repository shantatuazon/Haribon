import type { Status } from "../../types/cms";

function StatusBadge({ status }: { status: Status }) {
  return <span className={`admin-badge ${status}`}>{status === "published" ? "Published" : "Draft"}</span>;
}

export default StatusBadge;
