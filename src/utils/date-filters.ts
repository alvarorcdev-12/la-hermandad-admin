import { format } from 'date-fns';
import type { DateRange } from 'react-day-picker';

export const ORDER_TIME_ZONE = 'America/La_Paz';

export interface ApiDateRange {
  startDate?: string;
  endDate?: string;
}

export const mapDateRangeToApiParams = (range?: DateRange): ApiDateRange => {
  if (!range?.from) return {};

  return {
    startDate: format(range.from, 'yyyy-MM-dd'),
    endDate: format(range.to ?? range.from, 'yyyy-MM-dd'),
  };
};
