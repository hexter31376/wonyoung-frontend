export type InstanceStatus = "running" | "stopped" | "error";

/** 사용률은 0에서 100 사이의 백분율이고, 측정값이 없으면 null이다. */
export type Instance = {
  id: string;
  name: string;
  kind: string;
  address: string;
  status: InstanceStatus;
  cpu: number | null;
  memory: number | null;
  disk: number | null;
  uptime: string | null;
};

export const instanceStatusLabels: Record<InstanceStatus, string> = {
  running: "실행 중",
  error: "문제 있음",
  stopped: "중지됨",
};
