import type { ReactNode } from "react";

type Service = {
  name: string;
  description: string;
  tone: string;
  art: ReactNode;
};

const services: Service[] = [
  {
    name: "블로그",
    description: "글을 쓰고 모아 두는 곳",
    tone: "bg-[#ffe600] text-[#1a1a19]",
    art: (
      <>
        <path d="M50 20h75l30 30v130H50z" fill="#fff" />
        <path d="M125 20v30h30z" fill="#1a1a19" />
        <path d="M68 80h68M68 104h68M68 128h42" stroke="#1a1a19" strokeWidth="8" />
      </>
    ),
  },
  {
    name: "NAS",
    description: "파일을 보관하고 꺼내 보는 곳",
    tone: "bg-[#1a1a19] text-white dark:bg-[#30302e]",
    art: (
      <>
        <path d="M35 30h130v140H35z" fill="#d8d8d4" />
        <path d="M48 44h46v112H48zM106 44h46v112h-46z" fill="#fff" />
        <path d="M60 60h22M118 60h22" stroke="#1a1a19" strokeWidth="6" />
        <circle cx="71" cy="138" r="6" fill="#1a1a19" />
        <circle cx="129" cy="138" r="6" fill="#ffe600" />
      </>
    ),
  },
  {
    name: "메일",
    description: "메일을 주고받는 곳",
    tone: "bg-[#d8d8d4] text-[#1a1a19]",
    art: (
      <>
        <path d="M25 50h150v105H25z" fill="#fff" />
        <path d="M25 50h150l-75 62z" fill="#1a1a19" />
        <circle cx="168" cy="52" r="15" fill="#ffe600" />
      </>
    ),
  },
  {
    name: "AI",
    description: "묻고 답을 얻는 곳",
    tone: "bg-[#f0f0ed] text-[#1a1a19]",
    art: (
      <>
        <path d="M25 30h110v75H65l-22 22v-22H25z" fill="#1a1a19" />
        <path d="M75 85h100v70h-18v22l-22-22H75z" fill="#ffe600" />
        <path d="M95 110h60M95 130h36" stroke="#1a1a19" strokeWidth="7" />
      </>
    ),
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="px-5 pt-10 pb-8 sm:px-10 sm:pt-16 sm:pb-12">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          wonyoung
        </h1>
        <p className="mt-3 text-base opacity-70 sm:text-lg">
          블로그, 파일, 메일, AI를 한곳에서 씁니다.
        </p>
      </header>

      <main className="flex flex-1">
        <ul className="grid flex-1 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
          {services.map(({ name, description, tone, art }) => (
            <li
              key={name}
              className={`flex min-h-64 flex-col justify-between gap-8 p-5 sm:p-10 ${tone}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold">{name}</h2>
                  <p className="mt-1">{description}</p>
                </div>
                <span className="shrink-0 rounded-full border border-current px-3 py-1 text-sm">
                  준비 중
                </span>
              </div>
              <svg
                viewBox="0 0 200 200"
                fill="none"
                aria-hidden="true"
                className="size-36 self-end xl:size-48"
              >
                {art}
              </svg>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
