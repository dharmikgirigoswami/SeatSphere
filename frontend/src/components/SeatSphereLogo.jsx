import { Link } from 'react-router-dom';

export default function SeatSphereLogo({ size = 'md', to = '/' }) {
  const iconSize = size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'lg' ? 'text-[24px]' : 'text-[20px]';

  const content = (
    <span className="group inline-flex items-center gap-2.5 text-white no-underline">
      <span
        className={`relative flex ${iconSize} shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[#181326] shadow-md shadow-[#ef4444]/10 transition-transform duration-200 group-hover:scale-105`}
      >
        <img
          src="/logo.png"
          alt="SeatSphere logo"
          className="h-full w-full object-cover"
        />
      </span>
      <span className={`${textSize} font-bold tracking-[-0.03em] text-white`}>
        Seat<span className="font-normal text-white/90">Sphere</span>
      </span>
    </span>
  );

  if (!to) return content;
  return (
    <Link to={to} className="focus:outline-none">
      {content}
    </Link>
  );
}
