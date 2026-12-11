import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/jetbrains-mono/500.css';

// Brand colors sampled from dynamixdev.com
export const C = {
  bg: '#1E1E2F',
  bgDeep: '#16161F',
  card: '#2A2A3D',
  slate: '#3A3A52',
  teal: '#00C9A7',
  tealDark: '#0E9F86',
  tealSoft: '#1A323D',
  orange: '#FF7A2F',
  yellow: '#FFC94A',
  white: '#FFFFFF',
  muted: '#A9A9BF',
};

// Fonts were picked by eye to match the site (Poppins / DM Sans / JetBrains Mono).
// If the brand uses others, swap the @fontsource imports above and these names.
export const F = {
  head: '"Poppins", sans-serif',
  body: '"DM Sans", sans-serif',
  mono: '"JetBrains Mono", monospace',
};

// Brand files live in public/brand. Replace a file with the same name to update it everywhere.
export const BRAND = {
  logoFull: 'brand/logo-full.png', // icon + "DynamixDev" wordmark, white text, for dark backgrounds
  logoIcon: 'brand/logo-icon.png', // teal circle + bolt
  tagline: 'Fix. Build. Done.',
  cta: 'Book a 30-min call →',
  url: 'dynamixdev.com',
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
// The music bed runs at 128 BPM: one beat = 14.06 frames
export const BEAT = (60 / 128) * FPS;

// Layout safe area: TikTok/Reels cover the bottom ~20% and a column on the right
export const SAFE = {left: 84, right: 150, top: 330, bottom: 1480};
