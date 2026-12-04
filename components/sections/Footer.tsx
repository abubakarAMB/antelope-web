import Image from "next/image";

const cols = [
  { h: "Antelope", links: [["How it works", "#how"], ["Categories", "#categories"], ["Areas we serve", "#areas"], ["Safety and trust", "#problem"]] },
  { h: "Partners", links: [["For vendors", "#partners"], ["Ride with Antelope", "#partners"]] },
  { h: "Help", links: [["Support", "#footer"], ["FAQs", "#footer"], ["Refund policy", "#footer"], ["Terms", "#footer"], ["Privacy", "#footer"]] },
];

export function Footer() {
  return (
    <footer id="footer">
      <div className="wrap">
        <div className="top">
          <div>
            <Image src="/brand/logo-white.png" className="flogo" alt="Antelope" width={1526} height={606} />
            <p>The smarter way to live. Everyday essentials from trusted stores, delivered in under 60 minutes.</p>
          </div>
          {cols.map((c) => (
            <div key={c.h}>
              <h4>{c.h}</h4>
              <ul>{c.links.map(([l, href]) => <li key={l}><a href={href}>{l}</a></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="bot"><span>&copy; 2026 Antelope. Kano, Nigeria.</span><span>English · Hausa</span></div>
      </div>
    </footer>
  );
}
