"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import {
  LayoutDashboard,
  Sparkles,
  BarChart3,
  MessageSquare,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/content", label: "Content", icon: Sparkles },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/comments", label: "Comments", icon: MessageSquare },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Dock() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const dockRef = useRef<HTMLDivElement>(null);

  // Close on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Load profile pic
  useEffect(() => {
    const saved = localStorage.getItem("channel_thumbnail");
    if (saved) {
      setProfilePic(saved);
      return;
    }

    const apiKey = localStorage.getItem("yt_api_key") || process.env.NEXT_PUBLIC_YT_API_KEY || "";
    const handle = localStorage.getItem("channel_handle") || process.env.NEXT_PUBLIC_CHANNEL_HANDLE || "@Black.Online";

    if (apiKey) {
      fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=snippet&forHandle=${handle}&key=${apiKey}`
      )
        .then((r) => r.json())
        .then((data) => {
          const thumb = data.items?.[0]?.snippet?.thumbnails?.default?.url;
          if (thumb) {
            setProfilePic(thumb);
            localStorage.setItem("channel_thumbnail", thumb);
          }
        })
        .catch(() => {});
    }
  }, []);

  return (
    <div ref={dockRef} className="fixed bottom-0 left-1/2 z-50 -translate-x-1/2 select-none pointer-events-none">
      <div className={cn("relative flex flex-col items-center pointer-events-auto", isOpen && "dock-expanded")}>

        {/* Nav items in arc — collapsed by default */}
        <div className="relative h-[130px] w-[340px] mb-[-10px]">
          {navItems.map((item, i) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                data-tooltip={item.label}
                className={cn(
                  "absolute left-1/2 bottom-0 dock-item flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full transition-all duration-400",
                  isActive
                    ? "bg-burgundy text-white shadow-[0_0_20px_rgba(139,34,82,0.5)]"
                    : "bg-white/[0.06] text-text-secondary hover:bg-white/[0.12] hover:text-text-primary"
                )}
                style={{ "--i": i, "--total": navItems.length } as React.CSSProperties}
                onClick={() => setIsOpen(false)}
              >
                <item.icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </Link>
            );
          })}
        </div>

        {/* Profile picture — toggle button */}
        <div className="relative z-10 mb-[-18px]">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              "profile-pic h-[68px] w-[68px] rounded-full border-[3px] border-background overflow-hidden bg-surface shadow-lg shadow-black/30 transition-transform duration-400 cursor-pointer focus:outline-none",
              isOpen && "rotate-12 border-burgundy/40"
            )}
          >
            {profilePic ? (
              <img
                src={profilePic}
                alt="Channel"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-burgundy/10">
                <span className="font-display text-lg font-semibold text-burgundy">
                  1B
                </span>
              </div>
            )}
          </button>
        </div>

        {/* Glass pill base */}
        <div className={cn(
          "relative h-[52px] rounded-t-[36px] bg-white/[0.04] backdrop-blur-xl border-t border-white/[0.06] shadow-[0_-8px_40px_rgba(0,0,0,0.3)] transition-all duration-400",
          isOpen ? "w-[360px]" : "w-[120px]"
        )} />
      </div>
    </div>
  );
}
