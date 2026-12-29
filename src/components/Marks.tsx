export function WhatsApp({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M12.08 1a10.9 10.9 0 0 0-9.46 16.31L1.08 23l5.8-1.53A10.92 10.92 0 1 0 12.08 1Zm0 1.93A8.98 8.98 0 1 1 7.5 19.65l-.36-.21-3.33.87.9-3.25-.25-.38a9 9 0 0 1 7.62-13.75Z"
      />
      <path d="M8.4 6.95c.37-.01.48.06.65.46l.97 2.22c.09.25.07.43-.12.71l-.72.92c-.18.21-.16.35-.03.57.66 1.16 2.09 2.63 3.86 3.29.24.09.4.08.55-.1l1.06-1.27c.18-.22.36-.24.62-.14l2.28 1.09c.28.14.35.26.32.56-.12 1.64-1 2.22-2.27 2.5-1.36.31-3.92-.75-5.43-1.85-2.05-1.48-4.1-4.22-4.02-6.17.04-.99.6-2.12 1.38-2.61.21-.14.55-.18.9-.18Z" />
    </svg>
  );
}

export function Stripes() {
  return (
    <svg aria-hidden="true" width="32" height="14" viewBox="0 0 32 14" fill="currentColor">
      <path d="M4 0h6L6 14H0zM14 0h6l-4 14h-6z" />
      <path d="M24 0h6l-4 14h-6z" fill="var(--ochre)" />
    </svg>
  );
}
