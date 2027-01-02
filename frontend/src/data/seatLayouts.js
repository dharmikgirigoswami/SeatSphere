export const SEAT_CATEGORIES = {
  'Premium Plus': {
    id: 'Premium Plus',
    label: 'Premium Plus Rows',
    multiplier: 1.95,
    fixedPrice: 430,
    baseHint: 'Wide luxury loungers with best acoustic center',
  },
  Prime: {
    id: 'Prime',
    label: 'Prime Rows',
    multiplier: 1.72,
    fixedPrice: 380,
    baseHint: 'Optimal elevated mid-hall sightlines',
  },
  Classic: {
    id: 'Classic',
    label: 'Classic Rows',
    multiplier: 1.63,
    fixedPrice: 360,
    baseHint: 'Closest immersive screen rows',
  },
  // Kept for backward compatibility with existing admin screens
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
    screenPosition: 'bottom',
    maxSeatsPerBooking: 8,
    rows: ['C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'],
    cols: 23,
    aisleAfterCols: [5, 18],
    rowConfigs: [
      { rowLabel: 'C', category: 'Premium Plus', price: 430, seatCount: 23, aisleAfterCols: [5, 18], blockedSeats: [] },
      { rowLabel: 'D', category: 'Premium Plus', price: 430, seatCount: 23, aisleAfterCols: [5, 18], blockedSeats: ['D1', 'D23'] },
      { rowLabel: 'E', category: 'Premium Plus', price: 430, seatCount: 23, aisleAfterCols: [5, 18], blockedSeats: [] },
      { rowLabel: 'F', category: 'Premium Plus', price: 430, seatCount: 23, aisleAfterCols: [5, 18], accessibleSeats: ['F5', 'F19'] },
      { rowLabel: 'G', category: 'Prime', price: 380, seatCount: 23, aisleAfterCols: [5, 18] },
      { rowLabel: 'H', category: 'Prime', price: 380, seatCount: 23, aisleAfterCols: [5, 18] },
      { rowLabel: 'I', category: 'Prime', price: 380, seatCount: 23, aisleAfterCols: [5, 18] },
      { rowLabel: 'J', category: 'Prime', price: 380, seatCount: 23, aisleAfterCols: [5, 18] },
      { rowLabel: 'K', category: 'Prime', price: 380, seatCount: 23, aisleAfterCols: [5, 18] },
      { rowLabel: 'L', category: 'Prime', price: 380, seatCount: 23, aisleAfterCols: [5, 18] },
      { rowLabel: 'M', category: 'Prime', price: 380, seatCount: 23, aisleAfterCols: [5, 18], blockedSeats: ['M12'] },
      { rowLabel: 'N', category: 'Classic', price: 360, seatCount: 20, aisleAfterCols: [4, 16] },
      { rowLabel: 'O', category: 'Classic', price: 360, seatCount: 18, aisleAfterCols: [4, 14], accessibleSeats: ['O4', 'O15'] },
    ],
  },
  {
    id: 'screen-dolby',
    name: 'Screen 2 · Dolby Atmos',
    screenPosition: 'bottom',
    maxSeatsPerBooking: 8,
    rows: ['C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
    cols: 18,
    aisleAfterCols: [4, 14],
    rowConfigs: [
      { rowLabel: 'C', category: 'Premium Plus', price: 390, seatCount: 18, aisleAfterCols: [4, 14] },
      { rowLabel: 'D', category: 'Premium Plus', price: 390, seatCount: 18, aisleAfterCols: [4, 14] },
      { rowLabel: 'E', category: 'Premium Plus', price: 390, seatCount: 18, aisleAfterCols: [4, 14], accessibleSeats: ['E4', 'E15'] },
      { rowLabel: 'F', category: 'Prime', price: 320, seatCount: 18, aisleAfterCols: [4, 14] },
      { rowLabel: 'G', category: 'Prime', price: 320, seatCount: 18, aisleAfterCols: [4, 14] },
      { rowLabel: 'H', category: 'Prime', price: 320, seatCount: 18, aisleAfterCols: [4, 14] },
      { rowLabel: 'I', category: 'Prime', price: 320, seatCount: 18, aisleAfterCols: [4, 14] },
      { rowLabel: 'J', category: 'Classic', price: 240, seatCount: 16, aisleAfterCols: [4, 12] },
      { rowLabel: 'K', category: 'Classic', price: 240, seatCount: 16, aisleAfterCols: [4, 12], blockedSeats: ['K8'] },
      { rowLabel: 'L', category: 'Classic', price: 240, seatCount: 14, aisleAfterCols: [3, 11] },
    ],
  },
  {
    id: 'screen-luxe',
    name: 'Screen 3 · Luxe Lounge',
    screenPosition: 'bottom',
    maxSeatsPerBooking: 6,
    rows: ['A', 'B', 'C', 'D', 'E', 'F'],
    cols: 12,
    aisleAfterCols: [3, 9],
    rowConfigs: [
      { rowLabel: 'A', category: 'Premium Plus', price: 520, seatCount: 12, aisleAfterCols: [3, 9], accessibleSeats: ['A3'] },
      { rowLabel: 'B', category: 'Premium Plus', price: 520, seatCount: 12, aisleAfterCols: [3, 9] },
      { rowLabel: 'C', category: 'Prime', price: 420, seatCount: 12, aisleAfterCols: [3, 9] },
      { rowLabel: 'D', category: 'Prime', price: 420, seatCount: 12, aisleAfterCols: [3, 9] },
      { rowLabel: 'E', category: 'Classic', price: 340, seatCount: 10, aisleAfterCols: [3, 7] },
      { rowLabel: 'F', category: 'Classic', price: 340, seatCount: 10, aisleAfterCols: [3, 7] },
    ],
  },
];

/**
 * Generates normalized theatre-specific seat layout data supporting:
 * - dynamic row counts & seat counts per row
 * - left / center / right blocks via aisleAfterCols
 * - per-row category labels & prices
 * - blocked, accessible, booked & locked seats
 */
export function buildSeatLayoutData({
  layoutConfig = DEFAULT_SCREEN_LAYOUTS[0],
  basePrice = 220,
  bookedSeatIds = [],
  lockedSeatIds = [],
}) {
  const bookedSet = new Set(bookedSeatIds);
  const lockedSet = new Set(lockedSeatIds);

  const rowConfigs =
    Array.isArray(layoutConfig.rowConfigs) && layoutConfig.rowConfigs.length > 0
      ? layoutConfig.rowConfigs
      : (layoutConfig.rows || []).map((rowLabel) => {
          let category = 'Prime';
          let price = Math.round((basePrice * 1.15) / 10) * 10;
          if (layoutConfig.reclinerRows?.includes(rowLabel)) {
            category = 'Premium Plus';
            price = Math.round((basePrice * 1.9) / 10) * 10;
          } else if (layoutConfig.premiumRows?.includes(rowLabel)) {
            category = 'Prime';
            price = Math.round((basePrice * 1.35) / 10) * 10;
          } else {
            category = 'Classic';
            price = Math.round(basePrice / 10) * 10;
          }
          return {
            rowLabel,
            category,
            price,
            seatCount: layoutConfig.cols || 14,
            aisleAfterCols: layoutConfig.aisleAfterCol ? [layoutConfig.aisleAfterCol] : [],
            blockedSeats: [],
            accessibleSeats: [],
            gapSeats: [],
          };
        });

  const seats = [];
  const rows = [];
  const categoryPrices = {};

  rowConfigs.forEach((rowCfg, rowIndex) => {
    const rowLabel = rowCfg.rowLabel;
    rows.push(rowLabel);
    const blockedSet = new Set(rowCfg.blockedSeats || []);
    const accessibleSet = new Set(rowCfg.accessibleSeats || []);
    const gapSet = new Set(rowCfg.gapSeats || []);
    const price = Number(rowCfg.price) || Math.round(basePrice / 10) * 10;
    categoryPrices[rowCfg.category] = price;

    for (let col = 1; col <= rowCfg.seatCount; col += 1) {
      if (gapSet.has(col)) continue;
      const padded = String(col).padStart(2, '0');
      const id = `${rowLabel}${col}`;
      let status = 'available';
      if (blockedSet.has(id)) status = 'blocked';
      else if (bookedSet.has(id)) status = 'booked';
      else if (lockedSet.has(id)) status = 'locked';

      seats.push({
        id,
        row: rowLabel,
        rowIndex,
        col,
        numberLabel: padded,
        label: `${rowLabel}${padded}`,
        category: rowCfg.category,
        price,
        status,
        isAccessible: accessibleSet.has(id),
        position3D: {
          x: col - rowCfg.seatCount / 2,
          y: rowIndex * 0.45,
          z: (rowConfigs.length - rowIndex) * 1.1,
        },
      });
    }
  });

  return {
    layoutId: layoutConfig.id || layoutConfig._id || 'screen-default',
    screenName: layoutConfig.name || 'Main Screen',
    screenPosition: layoutConfig.screenPosition || 'bottom',
    maxSeatsPerBooking: layoutConfig.maxSeatsPerBooking || 8,
    rows,
    rowConfigs,
    cols: layoutConfig.cols || Math.max(...rowConfigs.map((r) => r.seatCount), 12),
    categoryPrices,
    seats,
  };
}
