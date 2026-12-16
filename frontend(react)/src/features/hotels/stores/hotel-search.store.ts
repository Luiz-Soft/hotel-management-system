import { create } from 'zustand'
import type { operations } from '@hotel-management/api-contracts'

type HotelSearchParams =
  operations['searchHotels']['parameters']['query']

type SearchDraft = Pick<
  HotelSearchParams,
  'destination' | 'checkIn' | 'checkOut'
> & {
  guests: string
}

type HotelSearchStore = SearchDraft & {
  updateDraft: (changes: Partial<SearchDraft>) => void
}

export const useHotelSearchStore = create<HotelSearchStore>()((set) => ({
  destination: '',
  checkIn: '',
  checkOut: '',
  guests: '1',

  updateDraft: (changes) => set(changes),
}))