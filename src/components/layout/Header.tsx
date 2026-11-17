
"use client";

import { useEffect, useState } from "react";
import { Bell, ChevronDown, Clock3, Menu } from "lucide-react";

export default function Header() {
  const [time, setTime] = useState("--:--:--");

  useEffect(() => {
    const update = () => {
      setTime(
        new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date())
      );
    };

    update();

    const timer = setInterval(update, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#24354a] bg-[#0d1726]/95 px-4 backdrop-blur md:px-7">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Menu"
          className="rounded-md border border-slate-700 p-2 text-slate-400 lg:hidden"
        >
          <Menu size={19} />
        </button>

        <div>
          <h2 className="text-base font-bold text-slate-100 md:text-lg">
            Operations Command Center
          </h2>
          <p className="mt-0.5 text-[10px] text-slate-500 md:text-xs">
            Pusat Kendali dan Pemantauan Banjir
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-5">
        <div className="hidden items-center gap-2 border-r border-slate-700 pr-5 sm:flex">
          <Clock3 size={15} className="text-slate-500" />
          <span className="font-mono text-xs tabular-nums text-slate-300">
            WIB {time}
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-amber-500/25 bg-amber-500/5 px-2.5 py-2">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          <span className="text-[10px] font-bold tracking-wide text-amber-300">
            DEMO MODE
          </span>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-md border border-slate-700 p-2 text-slate-400"
        >
          <Bell size={17} />
        </button>

        <div className="hidden items-center gap-2 sm:flex">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 text-xs font-bold text-cyan-300">
            OP
          </div>

          <div className="hidden md:block">
            <p className="text-xs font-semibold text-slate-200">
              Operator
            </p>
            <p className="text-[10px] text-slate-500">
              System Administrator
            </p>
          </div>

          <ChevronDown size={14} className="text-slate-500" />
        </div>
      </div>
    </header>
  );
}
