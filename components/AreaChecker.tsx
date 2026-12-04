"use client";

import { useState, type FormEvent } from "react";
import { zones } from "@/lib/content";
import { Icon } from "./Icon";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

type Result = { tone: "yes" | "soon" | "no" | "idle"; text: string; hit?: string };

const idle: Result = { tone: "idle", text: "Not in your area yet? Join the waitlist and we'll tell you the day we arrive." };

function check(query: string): Result {
  const q = norm(query);
  if (!q) return idle;
  // Allow "Bompai" for "Bompai GRA", and small typos at the end.
  const zone = zones.find((z) => norm(z.name) === q || norm(z.name).startsWith(q) || q.startsWith(norm(z.name).replace(/gra$/, "")));
  if (!zone) return { tone: "no", text: `We're not in ${query.trim()} yet. Join the waitlist and we'll tell you the day we arrive.` };
  if (zone.launching) return { tone: "yes", hit: zone.name, text: `Good news: ${zone.name} is one of our first launch areas.` };
  return { tone: "soon", hit: zone.name, text: `${zone.name} is coming soon. Join the waitlist and we'll tell you the day we arrive.` };
}

export function AreaChecker() {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<Result>(idle);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setResult(check(value));
  };

  return (
    <div className="grid">
      <div className="copy">
        <p className="eyebrow">Areas we serve</p>
        <h2 className="h2">Do we deliver to you?</h2>
        <p className="lead">Antelope is launching area by area across Kano, so every neighbourhood gets fast, reliable delivery from day one.</p>
        <form className="check" onSubmit={submit} autoComplete="off">
          <Icon name="pin" />
          <label className="sr" htmlFor="area">Your area</label>
          <input id="area" name="area" list="area-list" placeholder="Enter your area, e.g. Bompai GRA" value={value} onChange={(e) => setValue(e.target.value)} />
          <button className="btn navy sm" type="submit">Check</button>
        </form>
        <datalist id="area-list">{zones.map((z) => <option key={z.name} value={z.name} />)}</datalist>
        <p className={`result ${result.tone}`} role="status" aria-live="polite">{result.text}</p>
      </div>
      <ul className="zones">
        {zones.map((z) => (
          <li key={z.name} className={["zone", z.launching && "first", result.hit === z.name && "hit"].filter(Boolean).join(" ")}>
            <b>{z.name}</b>
            <span>{z.launching ? <><Icon name="check" w={2.4} />Launching first</> : "Coming soon"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
