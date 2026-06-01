type SharkProps = {
  mood: "idle" | "happy" | "celebrate";
  feeding?: boolean;
  snackSrc?: string;
  snackAlt?: string;
};

export function Shark({
  mood,
  feeding = false,
  snackSrc = "/assets/images/snacks/donut.png",
  snackAlt = "snack"
}: SharkProps) {
  return (
    <div className={`shark-wrap shark-${mood} ${feeding ? "shark-feeding" : ""}`}>
      <img
        className="shark-frame shark-frame-idle"
        src="/assets/images/shark-idle.png"
        alt="Friendly smiling shark"
        draggable="false"
      />
      <img
        className="shark-frame shark-frame-open"
        src="/assets/images/shark-open.png"
        alt=""
        draggable="false"
      />
      <img
        className="shark-frame shark-frame-wink"
        src="/assets/images/shark-wink.png"
        alt=""
        draggable="false"
      />
      {feeding && (
        <>
          <span className="shark-bite-ring" aria-hidden="true" />
          <img className="shark-treat shark-treat-fly" src={snackSrc} alt={snackAlt} draggable="false" />
          <span className="shark-bite-piece bite-piece-one" aria-hidden="true" />
          <span className="shark-bite-piece bite-piece-two" aria-hidden="true" />
          <span className="shark-bite-piece bite-piece-three" aria-hidden="true" />
          <span className="shark-giggle-dot dot-one" aria-hidden="true" />
          <span className="shark-giggle-dot dot-two" aria-hidden="true" />
        </>
      )}
    </div>
  );
}
