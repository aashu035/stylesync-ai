/**
 * @file styleCards.js
 * Generates and renders outfit recommendation cards.
 */

// Basic SVG icons for styles
const ICONS = {
  casual: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z"/></svg>',
  formal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
  street: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>',
  evening: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>'
};

/**
 * Gets style cards for a given season.
 * @param {string} season - Season name ('spring', 'summer', 'autumn', 'winter')
 * @returns {Array<Object>} Array of style card data
 */
export function getStyleCards(season) {
  const cards = {
    spring: [
      {
        title: 'Fresh & Light Casual',
        description: 'A relaxed denim look paired with warm pastels.',
        colors: ['#FFCBA4', '#00FFFF', '#FFFFF0'],
        style: 'casual',
        icon: ICONS.casual
      },
      {
        title: 'Crisp Professional',
        description: 'Light camel suit with a pop of bright coral.',
        colors: ['#C19A6B', '#FF7F50', '#FFFFF0'],
        style: 'formal',
        icon: ICONS.formal
      },
      {
        title: 'Vibrant Streetwear',
        description: 'Golden yellow accents on warm neutral base.',
        colors: ['#FFDF00', '#98FF98', '#FFFFF0'],
        style: 'street',
        icon: ICONS.street
      },
      {
        title: 'Sunset Evening',
        description: 'Flowing coral and salmon tones with gold jewelry.',
        colors: ['#FF7F50', '#FA8072', '#FFDF00'],
        style: 'evening',
        icon: ICONS.evening
      }
    ],
    summer: [
      {
        title: 'Breezy Weekend',
        description: 'Soft lavender paired with dove grey basics.',
        colors: ['#E6E6FA', '#6C6960', '#F8F8FF'],
        style: 'casual',
        icon: ICONS.casual
      },
      {
        title: 'Soft Tailoring',
        description: 'Powder blue blouse under a slate or navy blazer.',
        colors: ['#B0E0E6', '#6C6960', '#F8F8FF'],
        style: 'formal',
        icon: ICONS.formal
      },
      {
        title: 'Muted Urban',
        description: 'Sage green jacket with dusty rose elements.',
        colors: ['#9DC183', '#DCAE96', '#E6E6FA'],
        style: 'street',
        icon: ICONS.street
      },
      {
        title: 'Twilight Glamour',
        description: 'Elegant mauve and periwinkle with silver accessories.',
        colors: ['#E0B0FF', '#CCCCFF', '#F8F8FF'],
        style: 'evening',
        icon: ICONS.evening
      }
    ],
    autumn: [
      {
        title: 'Golden Hour Casual',
        description: 'Cozy mustard knits with olive bottoms.',
        colors: ['#FFDB58', '#808000', '#E2725B'],
        style: 'casual',
        icon: ICONS.casual
      },
      {
        title: 'Earthy Executive',
        description: 'Chocolate brown suit with a rust silk shirt.',
        colors: ['#7B3F00', '#B7410E', '#FFDB58'],
        style: 'formal',
        icon: ICONS.formal
      },
      {
        title: 'Urban Explorer',
        description: 'Layered moss green and burnt orange.',
        colors: ['#8A9A5B', '#CC5500', '#808000'],
        style: 'street',
        icon: ICONS.street
      },
      {
        title: 'Spice Market Night',
        description: 'Deep teal dress with bronze and gold accents.',
        colors: ['#008080', '#CC5500', '#7B3F00'],
        style: 'evening',
        icon: ICONS.evening
      }
    ],
    winter: [
      {
        title: 'High Contrast Casual',
        description: 'Crisp white tee with true black and a pop of red.',
        colors: ['#FFFFFF', '#000000', '#FF0000'],
        style: 'casual',
        icon: ICONS.casual
      },
      {
        title: 'Striking Corporate',
        description: 'Sharp black suit over an emerald or royal blue shirt.',
        colors: ['#000000', '#50C878', '#FFFFFF'],
        style: 'formal',
        icon: ICONS.formal
      },
      {
        title: 'Monochrome Edge',
        description: 'Black, white, and magenta color blocking.',
        colors: ['#000000', '#FF00FF', '#FFFFFF'],
        style: 'street',
        icon: ICONS.street
      },
      {
        title: 'Jewel Tone Gala',
        description: 'Deep purple or royal blue with platinum details.',
        colors: ['#301934', '#4169E1', '#FC8EAC'],
        style: 'evening',
        icon: ICONS.evening
      }
    ]
  };

  return cards[season?.toLowerCase()] || [];
}

/**
 * Renders style cards into a DOM container.
 * @param {HTMLElement} container - The container element to render into
 * @param {Array<Object>} cards - Array of card data from getStyleCards
 * @param {Object} userPalette - (Optional) user's palette data to display extra info
 */
export function renderStyleCards(container, cards, userPalette) {
  if (!container) return;
  
  container.innerHTML = '';
  
  if (!cards || cards.length === 0) {
    container.innerHTML = '<p>No style recommendations available.</p>';
    return;
  }
  
  cards.forEach((card, index) => {
    const cardEl = document.createElement('div');
    cardEl.className = 'style-card';
    cardEl.style.setProperty('--i', index);
    
    // Icon
    const iconDiv = document.createElement('div');
    iconDiv.className = 'style-card__icon';
    iconDiv.innerHTML = card.icon;
    
    // Tag
    const tag = document.createElement('span');
    tag.className = 'style-card__tag';
    tag.textContent = card.style.toUpperCase();
    
    // Title
    const title = document.createElement('h4');
    title.className = 'style-card__title';
    title.textContent = card.title;
    
    // Description
    const desc = document.createElement('p');
    desc.className = 'style-card__description';
    desc.textContent = card.description;
    
    // Colors
    const colorsDiv = document.createElement('div');
    colorsDiv.className = 'style-card__colors';
    
    card.colors.forEach(hex => {
      const dot = document.createElement('div');
      dot.style.width = '20px';
      dot.style.height = '20px';
      dot.style.borderRadius = '50%';
      dot.style.backgroundColor = hex;
      dot.style.display = 'inline-block';
      dot.style.marginRight = '5px';
      dot.style.border = '1px solid #ddd';
      dot.title = hex;
      colorsDiv.appendChild(dot);
    });
    
    cardEl.appendChild(iconDiv);
    cardEl.appendChild(tag);
    cardEl.appendChild(title);
    cardEl.appendChild(desc);
    cardEl.appendChild(colorsDiv);
    
    container.appendChild(cardEl);
  });
}
