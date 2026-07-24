/**
 * @file paletteEngine.js
 * Classifies user into a seasonal color palette and generates recommendations.
 */

/**
 * Classifies season based on analysis results
 * @param {Object} analysisResult - Result from analyzeImage
 * @returns {Object} Season classification data
 */
export function classifySeason(analysisResult) {
  const { warmth, skinTone } = analysisResult;
  const isWarm = warmth > 0.5;
  const isLight = skinTone.l > 55;
  
  if (isWarm && isLight) {
    return {
      season: 'spring',
      title: 'Warm Spring',
      description: 'Your coloring is warm, light, and clear. You shine in bright, warm colors that reflect the freshness of spring.',
      palette: [
        { hex: '#FF7F50', name: 'Coral' },
        { hex: '#FFCBA4', name: 'Peach' },
        { hex: '#FFFFF0', name: 'Warm Ivory' },
        { hex: '#FFDF00', name: 'Golden Yellow' },
        { hex: '#00FFFF', name: 'Aqua' },
        { hex: '#C19A6B', name: 'Light Camel' },
        { hex: '#FA8072', name: 'Salmon' },
        { hex: '#98FF98', name: 'Mint Green' }
      ],
      avoid: [
        { hex: '#000000', name: 'Black', reason: 'Too harsh for your light, warm coloring' },
        { hex: '#36454F', name: 'Charcoal', reason: 'Drains your natural warmth' },
        { hex: '#8C92AC', name: 'Cool Grey', reason: 'Clashes with your golden undertones' },
        { hex: '#A5F2F3', name: 'Ice Blue', reason: 'Too cool and frosty for your complexion' }
      ],
      metals: ['Gold', 'Light Gold', 'Copper']
    };
  } else if (!isWarm && isLight) {
    return {
      season: 'summer',
      title: 'Cool Summer',
      description: 'Your coloring is cool, light, and muted. You look best in soft, cool tones that complement your delicate complexion.',
      palette: [
        { hex: '#E6E6FA', name: 'Lavender' },
        { hex: '#B0E0E6', name: 'Powder Blue' },
        { hex: '#DCAE96', name: 'Dusty Rose' },
        { hex: '#F8F8FF', name: 'Soft White' },
        { hex: '#E0B0FF', name: 'Mauve' },
        { hex: '#CCCCFF', name: 'Periwinkle' },
        { hex: '#6C6960', name: 'Dove Grey' },
        { hex: '#9DC183', name: 'Sage Green' }
      ],
      avoid: [
        { hex: '#FFA500', name: 'Orange', reason: 'Clashes terribly with cool undertones' },
        { hex: '#FFFF00', name: 'Bright Yellow', reason: 'Overpowers your soft coloring' },
        { hex: '#FF6347', name: 'Tomato Red', reason: 'Too warm and intense' },
        { hex: '#000000', name: 'Black', reason: 'Creates too stark a contrast' }
      ],
      metals: ['Silver', 'Platinum', 'White Gold']
    };
  } else if (isWarm && !isLight) {
    return {
      season: 'autumn',
      title: 'Warm Autumn',
      description: 'Your coloring is warm, deep, and rich. You are enhanced by earthy, golden colors that mimic autumn foliage.',
      palette: [
        { hex: '#CC5500', name: 'Burnt Orange' },
        { hex: '#808000', name: 'Olive' },
        { hex: '#B7410E', name: 'Rust' },
        { hex: '#008080', name: 'Teal' },
        { hex: '#FFDB58', name: 'Mustard' },
        { hex: '#7B3F00', name: 'Chocolate Brown' },
        { hex: '#8A9A5B', name: 'Moss Green' },
        { hex: '#E2725B', name: 'Terracotta' }
      ],
      avoid: [
        { hex: '#FFD1DC', name: 'Pastel Pink', reason: 'Washes out your rich coloring' },
        { hex: '#89CFF0', name: 'Baby Blue', reason: 'Too cool and light for your depth' },
        { hex: '#FFFFFF', name: 'Bright White', reason: 'Too stark, stick to creams and ivories' },
        { hex: '#FF00FF', name: 'Fuchsia', reason: 'Clashes with your earthy tones' }
      ],
      metals: ['Gold', 'Brass', 'Bronze', 'Copper']
    };
  } else {
    // Winter (cool + deep)
    return {
      season: 'winter',
      title: 'Cool Winter',
      description: 'Your coloring is cool, deep, and high-contrast. You look stunning in vivid, icy colors and true neutrals.',
      palette: [
        { hex: '#FF0000', name: 'True Red' },
        { hex: '#50C878', name: 'Emerald' },
        { hex: '#4169E1', name: 'Royal Blue' },
        { hex: '#FFFFFF', name: 'Bright White' },
        { hex: '#FF00FF', name: 'Magenta' },
        { hex: '#FC8EAC', name: 'Icy Pink' },
        { hex: '#000000', name: 'True Black' },
        { hex: '#301934', name: 'Deep Purple' }
      ],
      avoid: [
        { hex: '#FFA500', name: 'Orange', reason: 'Clashes with your cool undertones' },
        { hex: '#F5F5DC', name: 'Beige', reason: 'Makes you look muddy and tired' },
        { hex: '#964B00', name: 'Warm Brown', reason: 'Fights with your cool clarity' },
        { hex: '#FFDB58', name: 'Mustard', reason: 'Drains color from your face' }
      ],
      metals: ['Silver', 'Platinum', 'White Gold']
    };
  }
}
