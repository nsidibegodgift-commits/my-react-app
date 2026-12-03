export function getTheme(themeMode) {
  const isDark = themeMode === 'dark';
  return {
    isDark,
    bgMain: isDark ? 'bg-[#262627] text-gray-100' : 'bg-[#F8F8FC] text-[#11181C]',
    cardBg: isDark ? 'bg-[#1e1e20] border-gray-700/80' : 'bg-white border-[#E8E8F0]',
    cardSurface: isDark ? 'bg-[#2E2E32] border-gray-700/70' : 'bg-[#F3EFFF] border-[#E4DBFF]',
    inputBg: isDark ? 'bg-[#18181A] border-gray-700 text-white' : 'bg-[#F4F4F9] border-[#E2E2EC] text-[#11181C]',
    subText: isDark ? 'text-gray-400' : 'text-[#6A7870]',
    hoverBg: isDark ? 'hover:bg-gray-800' : 'hover:bg-[#F3EFFF]'
  };
}