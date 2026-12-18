// Handwritten label + big title (+ optional text), the heading style used on the About and Contact pages.
export default function SectionHeading({
  label,
  title,
  text,
  center = false,
  as: Title = "h2",
}: {
  label: string;
  title: string;
  text?: string;
  center?: boolean;
  as?: "h1" | "h2";
}) {
  return (
    <div className={center ? "text-center" : ""}>
      <p className="mb-[13px] font-aurore text-2xl capitalize leading-[1.2] text-teal">{label}</p>
      <Title className="text-[42px] font-bold capitalize leading-[1.2] text-ink">{title}</Title>
      {text && <p className={`mt-[15px] text-base leading-[26px] text-[#444] ${center ? "mx-auto max-w-[648px]" : ""}`}>{text}</p>}
    </div>
  );
}
