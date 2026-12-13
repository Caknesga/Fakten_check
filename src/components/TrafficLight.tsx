export const TrafficLight = ({
  layout,
  emphasis = 0,
  loadingOpacity,
}: {
  layout: "popup" | "report";
  emphasis?: number;
  loadingOpacity?: number;
}) =>
  layout === "report" ? (
    <div className="signal" role="img" aria-label="Yellow traffic light">
      <span />
      <span className="active" />
      <span />
    </div>
  ) : (
    <div
      className="traffic-light"
      role="img"
      aria-label={
        loadingOpacity === undefined
          ? "Yellow traffic light"
          : "Check in progress"
      }
    >
      <i className="red" />
      <i
        className="yellow"
        style={{
          opacity: loadingOpacity,
          filter: `drop-shadow(0 0 5px rgb(240 183 44 / ${emphasis}))`,
        }}
      />
      <i className="green" />
    </div>
  );
