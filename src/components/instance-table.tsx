import {
  instanceStatusLabels,
  type Instance,
  type InstanceStatus,
} from "@/lib/instances";
import { cn } from "@/lib/utils";

const statuses: InstanceStatus[] = ["running", "error", "stopped"];

const dotColors: Record<InstanceStatus, string> = {
  running: "bg-success",
  error: "bg-destructive",
  stopped: "border-2 border-muted-foreground",
};

function StatusDot({ status }: { status: InstanceStatus }) {
  return (
    <span
      aria-hidden="true"
      className={cn("size-2.5 shrink-0 rounded-full", dotColors[status])}
    />
  );
}

function Usage({ value }: { value: number | null }) {
  if (value === null) {
    return <span className="text-muted-foreground">없음</span>;
  }
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-foreground/15 sm:block"
      >
        <span
          className={cn(
            "block h-full rounded-full",
            value >= 90 ? "bg-destructive" : "bg-primary",
          )}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </span>
      <span className="tabular-nums">{Math.round(value)}%</span>
    </span>
  );
}

export function InstanceSummary({ instances }: { instances: Instance[] }) {
  return (
    <ul className="flex gap-3 sm:gap-5">
      {statuses.map((status) => (
        <li key={status} className="flex items-center gap-1.5">
          <StatusDot status={status} />
          <span className="text-muted-foreground max-sm:sr-only">
            {instanceStatusLabels[status]}
          </span>
          <span className="font-medium tabular-nums">
            {instances.filter((item) => item.status === status).length}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function InstanceTable({ instances }: { instances: Instance[] }) {
  return (
    <table className="w-full text-left [&_td]:px-2 [&_td]:py-3 [&_td:first-child]:pl-4 [&_td:last-child]:pr-4 [&_th]:px-2 [&_th]:py-2.5 [&_th:first-child]:pl-4 [&_th:last-child]:pr-4">
      <thead className="border-b text-muted-foreground [&_th]:font-medium">
        <tr>
          <th scope="col">이름</th>
          <th scope="col">상태</th>
          <th scope="col">CPU</th>
          <th scope="col">메모리</th>
          <th scope="col" className="hidden md:table-cell">
            디스크
          </th>
          <th scope="col" className="hidden md:table-cell">
            가동 시간
          </th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {instances.length === 0 ? (
          <tr>
            <td colSpan={6}>
              <div className="py-3 text-center">
                <p className="font-medium">연결된 서버가 없습니다</p>
                <p className="mt-1 text-muted-foreground">
                  서버를 연결하면 상태와 사용량을 보여 줍니다.
                </p>
              </div>
            </td>
          </tr>
        ) : (
          instances.map((instance) => (
            <tr key={instance.id}>
              <th scope="row" className="font-normal">
                <span className="block font-medium break-all">
                  {instance.name}
                </span>
                <span className="block text-muted-foreground">
                  {instance.kind}
                  <span className="hidden sm:inline">
                    {" "}
                    · {instance.address}
                  </span>
                </span>
              </th>
              <td>
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <StatusDot status={instance.status} />
                  {instanceStatusLabels[instance.status]}
                </span>
              </td>
              <td>
                <Usage value={instance.cpu} />
              </td>
              <td>
                <Usage value={instance.memory} />
              </td>
              <td className="hidden md:table-cell">
                <Usage value={instance.disk} />
              </td>
              <td className="hidden whitespace-nowrap md:table-cell">
                {instance.uptime ?? "없음"}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
