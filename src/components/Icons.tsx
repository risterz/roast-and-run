import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function PinIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 12 15" fill="none" aria-hidden="true" {...props}>
      <path
        d="M6 1C3.2 1 1 3.2 1 6C1 9.5 6 14 6 14C6 14 11 9.5 11 6C11 3.2 8.8 1 6 1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="6" cy="6" r="2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function BagIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
      <path
        d="M2 5H14L13 15H3L2 5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 5V3.5C5 2 6.2 1 8 1C9.8 1 11 2 11 3.5V5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 19" fill="none" aria-hidden="true" {...props}>
      <path
        d="M2 9L10 2L18 9M4 7.5V17H16V7.5M8 17V12H12V17"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function OrderCupIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 19" fill="none" aria-hidden="true" {...props}>
      <path
        d="M3 6H14L13 16C12.8 17 12 17.5 11 17.5H6C5 17.5 4.2 17 4 16L3 6ZM14 8H16.5C17.8 8 18.5 8.8 18.5 10C18.5 11.2 17.8 12 16.5 12H13.6M6 2V4M11 2V4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PassportSealIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M10 5.5C9.2 8.5 10.8 11.5 10 14.5M7 7.5C7 5.5 13 5.5 13 10C13 14.5 7 14.5 7 12.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BackChevronIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 10 16" fill="none" aria-hidden="true" {...props}>
      <path
        d="M8.5 1.5L1.5 8L8.5 14.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HeartIcon({ filled, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg viewBox="0 0 18 16" fill={filled ? 'currentColor' : 'none'} aria-hidden="true" {...props}>
      <path
        d="M9 15C9 15 1.5 10.2 1.5 5.2C1.5 2.8 3.4 1 5.7 1C7.1 1 8.3 1.7 9 2.8C9.7 1.7 10.9 1 12.3 1C14.6 1 16.5 2.8 16.5 5.2C16.5 10.2 9 15 9 15Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 12 10" fill="none" aria-hidden="true" {...props}>
      <path
        d="M1.2 5.2L4.5 8.5L10.6 1.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CoffeeBeanSealIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 22 22" fill="none" aria-hidden="true" {...props}>
      <path
        d="M11 1.5C5.2 1.5 1.5 5.7 1.5 11C1.5 16.3 5.2 20.5 11 20.5C16.8 20.5 20.5 16.3 20.5 11C20.5 5.7 16.8 1.5 11 1.5ZM11 3C9.2 7.2 12.8 14.8 11 19"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" {...props}>
      <path
        d="M6 1.2V10.8M1.2 6H10.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MinusIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" {...props}>
      <path d="M1.5 6H10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PickupQrSvg(props: IconProps) {
  return (
    <svg viewBox="0 0 80 80" fill="currentColor" aria-label="Express pickup QR pass" {...props}>
      <path d="M0 0H25V25H0ZM4 4V21H21V4ZM8 8H17V17H8ZM55 0H80V25H55ZM59 4V21H76V4ZM63 8H72V17H63ZM0 55H25V80H0ZM4 59V76H21V59ZM8 63H17V72H8ZM32 0H38V6H32ZM44 0H50V12H44ZM32 12H40V20H32ZM44 18H50V26H44ZM0 32H8V40H0ZM14 32H26V38H14ZM32 30H44V42H32ZM50 32H62V38H50ZM68 32H80V40H68ZM6 44H18V50H6ZM26 44H34V52H26ZM42 46H54V52H42ZM60 44H74V50H60ZM32 56H42V64H32ZM48 56H58V66H48ZM66 56H80V64H66ZM32 70H44V80H32ZM50 72H62V80H50ZM68 70H80V80H68Z" />
    </svg>
  );
}
