import Image from "next/image";

const SIZES = {
  md: "h-56 w-56",
  lg: "h-64 w-64 sm:h-72 sm:w-72",
} as const;

/** Avatar circular — enquadramento mais aberto (rosto e cabelo visíveis). */
export function ArielyPortrait({
  size = "lg",
  priority,
}: {
  size?: keyof typeof SIZES;
  priority?: boolean;
}) {
  return (
    <div
      className={`relative mx-auto shrink-0 overflow-hidden rounded-full bg-pink-soft shadow-[0_4px_24px_rgba(232,121,169,0.15)] ring-2 ring-pink-muted ${SIZES[size]}`}
      style={{ clipPath: "circle(50% at 50% 50%)" }}
    >
      <Image
        src="/ariely-portrait.jpg"
        alt="Ariely"
        fill
        priority={priority}
        sizes={size === "lg" ? "288px" : "224px"}
        className="object-contain object-center"
      />
    </div>
  );
}