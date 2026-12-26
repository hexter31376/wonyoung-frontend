import {
  HardDrive,
  Mail,
  NotebookPen,
  Server,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type Destination = {
  id: string;
  name: string;
  description: string;
  keywords: string;
  icon: LucideIcon;
};

export type Service = Destination & { status: string };

export const services: Service[] = [
  {
    id: "blog",
    name: "블로그",
    description: "글을 쓰고 모아 둡니다.",
    keywords: "blog 포스트",
    status: "준비 중",
    icon: NotebookPen,
  },
  {
    id: "mail",
    name: "메일",
    description: "메일을 주고받습니다.",
    keywords: "mail email 이메일 편지",
    status: "준비 중",
    icon: Mail,
  },
  {
    id: "ai",
    name: "AI",
    description: "묻고 답을 얻습니다.",
    keywords: "인공지능 대화 채팅 chat",
    status: "준비 중",
    icon: Sparkles,
  },
  {
    id: "nas",
    name: "NAS",
    description: "파일을 보관하고 꺼내 봅니다.",
    keywords: "나스 저장소 드라이브 storage",
    status: "준비 중",
    icon: HardDrive,
  },
];

export const destinations: Destination[] = [
  ...services,
  {
    id: "instances",
    name: "인스턴스",
    description: "서버 상태와 사용량을 봅니다.",
    keywords: "server instance vm 컨테이너 cpu 메모리 디스크 모니터링",
    icon: Server,
  },
];
