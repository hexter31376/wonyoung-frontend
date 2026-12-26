import { HardDrive, Mail, NotebookPen, Sparkles } from "lucide-react";

import { ConsoleBar } from "@/components/console-bar";
import { LensCanvas } from "@/components/glass/lens-canvas";
import { InstanceSummary, InstanceTable } from "@/components/instance-table";
import { PhotoBackdrop } from "@/components/photo-backdrop";
import { Badge } from "@/components/ui/badge";
import { Widget, WidgetEmpty } from "@/components/widget";
import type { Instance } from "@/lib/instances";
import { services } from "@/lib/services";

const instances: Instance[] = [];

export default function Home() {
  return (
    <>
      <ConsoleBar />
      <div data-lens-scene className="relative isolate flex-1">
        <PhotoBackdrop className="fixed" />
        <LensCanvas />
        <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-12 sm:px-6">
          <h1 className="text-2xl font-semibold tracking-tight">대시보드</h1>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Widget
              title="서비스"
              action={
                <span className="text-muted-foreground">{services.length}개</span>
              }
              className="md:col-span-2"
            >
              <ul className="divide-y">
                {services.map(({ id, name, description, status, icon: Icon }) => (
                  <li key={id} className="flex items-center gap-3 px-4 py-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-foreground/10">
                      <Icon
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className="size-4.5"
                      />
                    </span>
                    <div className="min-w-0 flex-1 sm:grid sm:grid-cols-[8rem_1fr] sm:items-center">
                      <p className="font-medium">{name}</p>
                      <p className="text-muted-foreground">{description}</p>
                    </div>
                    <Badge variant="outline">{status}</Badge>
                  </li>
                ))}
              </ul>
            </Widget>
            <Widget id="nas" title="NAS 저장 공간">
              <WidgetEmpty icon={HardDrive} title="연결된 저장소가 없습니다">
                NAS를 연결하면 남은 용량을 보여 줍니다.
              </WidgetEmpty>
            </Widget>
            <Widget
              id="instances"
              title="인스턴스"
              action={<InstanceSummary instances={instances} />}
              className="md:col-span-2 md:max-lg:order-last lg:col-span-3"
            >
              <InstanceTable instances={instances} />
            </Widget>
            <Widget id="blog" title="최근 글">
              <WidgetEmpty icon={NotebookPen} title="아직 글이 없습니다">
                블로그가 열리면 새 글이 여기에 모입니다.
              </WidgetEmpty>
            </Widget>
            <Widget id="mail" title="받은 메일">
              <WidgetEmpty icon={Mail} title="연결된 메일이 없습니다">
                메일을 연결하면 새 메일을 보여 줍니다.
              </WidgetEmpty>
            </Widget>
            <Widget id="ai" title="최근 AI 대화">
              <WidgetEmpty icon={Sparkles} title="아직 대화가 없습니다">
                AI가 열리면 나눈 대화를 이어서 볼 수 있습니다.
              </WidgetEmpty>
            </Widget>
          </div>
        </main>
      </div>
    </>
  );
}
