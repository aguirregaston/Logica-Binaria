export enum Tab {
  CALCULATOR = 'CALCULATOR',
  CONVERTER = 'CONVERTER',
  COMPLEMENT = 'COMPLEMENT'
}

export enum Operation {
  ADD = '+',
  SUBTRACT = '-',
  MULTIPLY = '×'
}

export interface HistoryItem {
  expression: string;
  result: string;
  timestamp: number;
}