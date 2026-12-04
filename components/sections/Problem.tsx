import { pains } from "@/lib/content";
import { Anchor } from "../Anchor";
import { Icon } from "../Icon";

export function Problem() {
  return (
    <section className="problem" id="problem" data-nav="light">
      <div className="pin">
        <div className="wrap grid">
          <div className="copy">
            <h2 className="h2">Everyday shopping shouldn&apos;t be this stressful.</h2>
            <p className="lead">For many people in Kano State, getting simple everyday items has become frustrating, unpredictable and stressful.</p>
            <p className="end">It shouldn&apos;t be this way. <em>It doesn&apos;t have to be.</em></p>
          </div>
          <div className="pains" aria-label="What goes wrong today">
            {pains.map((p) => (
              <div className="pain" key={p.label}><span className="pi"><Icon name={p.icon} /></span>{p.label}</div>
            ))}
            <Anchor kind="box" className="turn-a" id="a-turn" scale={0} open={0} items={0} spin={0.25} sealed />
          </div>
        </div>
      </div>
    </section>
  );
}
