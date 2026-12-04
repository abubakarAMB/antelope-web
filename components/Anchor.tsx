/**
 * An invisible slot the WebGL stage reads to place a 3D object.
 * The stage projects the slot's on-screen rect into the scene, and blends
 * the box's pose between neighbouring anchors as the page scrolls.
 */
type BoxPose = {
  /** 0 hides the box, 1 is full size for the slot. */
  scale: number;
  /** Flap opening, 0 closed to 1 fully open. */
  open: number;
  /** 0 goods hidden in the box, 1 orbiting, 2 risen out in an arc. */
  items: number;
  /** Idle yaw swing amplitude in radians. */
  spin: number;
  /** Shows the tape across the closed flaps. */
  sealed?: boolean;
};

type Props =
  | ({ kind: "box"; className?: string; id?: string } & BoxPose)
  | { kind: "phone"; className?: string; id?: string };

export function Anchor(props: Props) {
  const data: Record<string, string> = { "data-anchor": props.kind };
  if (props.kind === "box") {
    data["data-scale"] = String(props.scale);
    data["data-open"] = String(props.open);
    data["data-items"] = String(props.items);
    data["data-spin"] = String(props.spin);
    if (props.sealed) data["data-sealed"] = "1";
  }
  return <div className={`anchor ${props.className ?? ""}`} id={props.id} aria-hidden="true" {...data} />;
}
