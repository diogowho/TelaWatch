import { useWindowDimensions } from "react-native";

const PAGE_PADDING = 16 * 2;
const GAP = 12;

/** Width of one cell in a wrapping grid, so `columns` cards fit per row */
export function useGridCellWidth(columns: number): number {
  const { width } = useWindowDimensions();
  return (width - PAGE_PADDING - (columns - 1) * GAP) / columns;
}

/** Grid columns for a full-width list: more columns on wide screens */
export function useGridColumns(): number {
  const { width } = useWindowDimensions();
  if (width >= 900) return 6;
  if (width >= 600) return 4;
  return 3;
}
