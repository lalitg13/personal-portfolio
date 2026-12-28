import type { SVGProps } from 'react';

/**
 * Recurring radial turbine / vortex spiral motif shared across:
 * navbar brand mark, rotating Selected Works stamp badge, card watermarks,
 * and interactive footer centerpiece.
 */
export function TurbineMark({
  blades = 8,
  strokeWidth = 1.6,
  ...props
}: SVGProps<SVGSVGElement> & { blades?: number; strokeWidth?: number }) {
  const angles = Array.from({ length: blades }, (_, i) => (i * 360) / blades);

  return (
    <svg
      viewBox="-50 -50 100 100"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      {angles.map((deg) => (
        <path
          key={deg}
          d="M 0 -44 C 22 -30 22 -12 0 0"
          transform={`rotate(${deg})`}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      ))}
      <circle cx="0" cy="0" r="3.2" fill="currentColor" />
    </svg>
  );
}

/** Bold dense spiral watermark used inside the 2-column dark comparison cards */
export function TurbineWatermark({ className = '' }: { className?: string }) {
  const blades = Array.from({ length: 18 }, (_, i) => i * 20);
  return (
    <svg
      viewBox="-120 -120 240 240"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {blades.map((deg) => (
        <path
          key={deg}
          d="M 0 -108 C 58 -76 62 -28 0 0"
          transform={`rotate(${deg})`}
          stroke="currentColor"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
      ))}
      <circle cx="0" cy="0" r="10" fill="currentColor" />
    </svg>
  );
}

/** Circular rotating stamp badge pairing curved text ring around the turbine mark */
export function RotatingStampBadge({
  text = 'LALIT GUDLA · ECE · ROBOTICS · SOFTWARE · ',
  className = '',
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 120 120"
        className="spin-slow absolute inset-0 h-full w-full"
      >
        <defs>
          <path
            id="stamp-ring-path"
            d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="7.4"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="1.8"
        >
          <textPath href="#stamp-ring-path">{text}</textPath>
        </text>
      </svg>
      <TurbineMark blades={10} strokeWidth={2.2} className="h-9 w-9 sm:h-10 sm:w-10" />
    </div>
  );
}
