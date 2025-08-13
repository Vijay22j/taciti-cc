import React from "react";
import { Image, Video } from "lucide-react";

export default function Media() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Media</h1>
      <div className="card">
        <div className="card-header">Photos & Videos (coming soon)</div>
        <div className="card-body text-white/70">
          Upload photos (awards, celebrations) and paste video links
          (YouTube/Drive/Reels). We’ll add labels like MOM / MOS / Celebrations.
          For now this is a placeholder; functionality comes next.
        </div>
      </div>
    </div>
  );
}
