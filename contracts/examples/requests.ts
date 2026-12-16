import type { components, operations } from '../api.js';

// These examples are compiled by npm run typecheck; they make no HTTP calls.
export const hotelSearch = {
  destination: 'Barcelona',
  checkIn: '2027-02-10',
  checkOut: '2027-02-12',
  guests: 2,
  page: 1,
  pageSize: 20,
} satisfies operations['searchHotels']['parameters']['query'];

export const reservationRequest = {
  hotelId: 'hotel_barcelona',
  roomId: 'room_101',
  checkIn: hotelSearch.checkIn,
  checkOut: hotelSearch.checkOut,
  guests: hotelSearch.guests,
  guest: {
    fullName: 'Ana Silva',
    email: 'ana@example.com',
    phone: '+34600111222',
  },
} satisfies operations['createReservation']['requestBody']['content']['application/json'];

// Call only after the guest explicitly accepts the displayed server quote.
export function paymentAfterAcceptance(acceptedQuoteId: string) {
  return {
    acceptedQuoteId,
  } satisfies operations['createPayment']['requestBody']['content']['application/json'];
}

// Call only after displaying and confirming the current cancellation terms.
export function cancellationAfterAcceptance(acceptedCancellationQuoteId: string) {
  return {
    acceptedCancellationQuoteId,
    reason: 'Mudança de planos',
  } satisfies operations['cancelReservation']['requestBody']['content']['application/json'];
}

export type ReservationResponse =
  operations['getReservation']['responses'][200]['content']['application/json'];

export type Reservation = components['schemas']['Reservation'];
export type ApiError = components['schemas']['ApiError'];
