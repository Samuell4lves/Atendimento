import type { ChannelFilter } from "../types";

export function tagClass(tag: string) {
  if (tag.includes("IA")) return "ai";
  if (tag.includes("Novo")) return "new";
  if (tag === "VIP") return "vip";
  return "";
}

export function ChannelDot({ channel }: { channel: ChannelFilter }) {
  if (channel === "all") return null;
  return <i className={channel} />;
}

