export const SEAT_CATEGORIES = {
  Regular: {
    id: 'Regular',
    label: 'Regular',
    multiplier: 1,
    baseHint: 'Standard view',
  },
  Premium: {
    id: 'Premium',
    label: 'Premium',
    multiplier: 1.35,
    baseHint: 'Optimal center view',
  },
  Recliner: {
    id: 'Recliner',
    label: 'Recliner',
    multiplier: 1.9,
    baseHint: 'Luxury extra legroom',
  },
};

export const DEFAULT_SCREEN_LAYOUTS = [
  {
    id: 'screen-imax',
    name: 'Screen 1 · IMAX Laser',
    rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'],
    cols: 14,
    aisleAfterCol: 7,
    reclinerRows: ['J'],
    premiumRows: ['E', 'F', 'G', 'H'],
  },
  {
    id: 'screen-dolby',
    name: 'Screen 2 · Dolby Atmos',
    rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    cols: 12,
    aisleAfterCol: 6,
    reclinerRows: ['H'],
    premiumRows: ['D', 'E', 'F', 'G'],
  },
  {
    id: 'screen-luxe',
    name: 'Screen 3 · Luxe Lounge',
    rows: ['A', 'B', 'C', 'D', 'E', 'F'],
    cols: 10,
    aisleAfterCol: 5,
    reclinerRows: ['E', 'F'],
    premiumRows: ['C', 'D'],
  },
];

/**
 * Generates normalized seat data usable by both 2D and 3D seat selection views.
 */
export function buildSeatLayoutData({
  layoutConfig = DEFAULT_SCREEN_LAYOUTS[0],
  basePrice = 220,
  bookedSeatIds = [],
  lockedSeatIds = [],
}) {
  const bookedSet = new Set(bookedSeatIds);
  const lockedSet = new Set(lockedSeatIds);

  const seats = [];
  const totalRows = layoutConfig.rows.length;

  layoutConfig.rows.forEach((rowLabel, rowIndex) => {
    let category = 'Regular';
    if (layoutConfig.reclinerRows.includes(rowLabel)) {
      category = 'Recliner';
    } else if (layoutConfig.premiumRows.includes(rowLabel)) {
      category = 'Premium';
    }

    const price = Math.round((basePrice * SEAT_CATEGORIES[category].multiplier) / 10) * 10;

    for (let col = 1; col <= layoutConfig.cols; col += 1) {
      const id = `${rowLabel}${col}`;
      let status = 'available';
      if (bookedSet.has(id)) status = 'booked';
      else if (lockedSet.has(id)) status = 'locked';

      // Normalized 3D coordinates for future 3D WebGL/Three.js seat map
      const aisleOffset = col > layoutConfig.aisleAfterCol ? 0.8 : 0;
      seats.push({
        id,
        row: rowLabel,
        rowIndex,
        col,
        label: id,
        category,
        price,
        status,
        position3D: {
          x: col - layoutConfig.cols / 2 + aisleOffset,
          y: rowIndex * 0.45,
          z: (totalRows - rowIndex) * 1.1,
        },
      });
    }
  });

  const categoryPrices = {
    Regular: Math.round((basePrice * SEAT_CATEGORIES.Regular.multiplier) / 10) * 10,
    Premium: Math.round((basePrice * SEAT_CATEGORIES.Premium.multiplier) / 10) * 10,
    Recliner: Math.round((basePrice * SEAT_CATEGORIES.Recliner.multiplier) / 10) * 10,
  };

  return {
    layoutId: layoutConfig.id,
    screenName: layoutConfig.name,
    rows: layoutConfig.rows,
    cols: layoutConfig.cols,
    aisleAfterCol: layoutConfig.aisleAfterCol,
    categoryPrices,
    seats,
  };
}
