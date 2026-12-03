export function buildAvatarUrl(name) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=7134eb&color=fff&size=200`;
}

export function buildUsername(firstName, surname) {
  return (
    `${firstName}${surname}`.toLowerCase().replace(/[^a-z0-9]/g, '') +
    Math.floor(10 + Math.random() * 89)
  );
}

export function formatCallTime(totalSeconds) {
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`;
}

export function getTextSizeClass(scale) {
  if (scale === 'large') return 'text-[17px]';
  if (scale === 'xlarge') return 'text-[19px]';
  return 'text-[15px]';
}