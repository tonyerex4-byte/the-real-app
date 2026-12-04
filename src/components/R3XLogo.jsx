import logoUrl from '@/assets/r3x-logo.png';

export default function R3XLogo({ className = 'h-8 w-8', glow = false }) {
  return (
    <img
      src={logoUrl}
      alt="R3X logo"
      className={`${glow ? 'logo-glow ' : ''}rounded-full object-cover ${className}`}
    />
  );
}