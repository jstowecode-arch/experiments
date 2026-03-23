export interface SpringConfig {
  damping: number;
  stiffness: number;
  mass: number;
}

export interface DialKitConfig {
  // Layout
  itemHeight: number;
  dialWidth: number;
  visibleItems: number; // 3 or 5

  // Selected item typography
  selectedFontSize: number;
  selectedFontFamily: string;
  selectedFontWeight: string;
  selectedColor: string;

  // Adjacent item typography
  adjacentFontSize: number;
  adjacentFontFamily: string;
  adjacentColor: string;
  adjacentOpacity: number;
  adjacentScale: number;

  // Background
  backgroundColor: string;

  // Indicator
  showIndicator: boolean;
  indicatorColor: string;

  // Label
  labelText: string;
  labelColor: string;
  labelFontSize: number;

  // Animation
  springConfig: SpringConfig;
}

export const defaultConfig: DialKitConfig = {
  itemHeight: 80,
  dialWidth: 300,
  visibleItems: 3,

  selectedFontSize: 80,
  selectedFontFamily: 'Georgia',
  selectedFontWeight: '700',
  selectedColor: '#2a2a2a',

  adjacentFontSize: 80,
  adjacentFontFamily: 'Georgia',
  adjacentColor: '#999',
  adjacentOpacity: 0.4,
  adjacentScale: 0.75,

  backgroundColor: '#F0EDE8',

  showIndicator: true,
  indicatorColor: '#aaa',

  labelText: 'ARTICLES PER WEEK',
  labelColor: '#999',
  labelFontSize: 11,

  springConfig: {
    damping: 18,
    stiffness: 180,
    mass: 1,
  },
};
