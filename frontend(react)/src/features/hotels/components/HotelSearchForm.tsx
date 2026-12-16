import { useState, type FormEvent } from 'react'
import type { operations } from '@hotel-management/api-contracts'

type HotelSeachParams = operations['searchHotels']['parameters']['query']

export default function HotelSearchForm(){
    const [error, setError] = useState<string | null>(null)

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setError(null)

        if( !destination.trim()){
            setError('Enter a city or hotel name.')
            return
        }

        if( checkOut <= checkIn){
            setError('Check-out must be after check-in')
            return
        }

        const search: HotelSeachParams = {
            destination: destination.trim(),
            checkIn,
            checkOut,
            guests: Number(guests),
        }

        console.log('Hotel search:', search)
    }

    const [destination, setDestination] = useState('')
    const [checkIn, setCheckIn ] = useState('')
    const [checkOut, setCheckout ] = useState('')
    const [guests, setGuests ] = useState('1')



    return (
        <form aria-label="Hotel search" onSubmit={ handleSubmit } >

        <div>
            <label htmlFor="check-in"> Check-in</label>
            <input id="check-in" name='checkIn' type='date' required value={checkIn} onChange={(event) => setCheckIn(event.currentTarget.value) } />
        </div>


        <div>
            <label htmlFor="check-out">Check-out</label>
            <input id="check-out" name="checkOut" type="date" required value={checkOut}  onChange={(event) => setCheckout(event.currentTarget.value)  }  />
        </div>

        <div>
            <label htmlFor="guests">Guests</label>
            <input id="guests" name="guests" type="number" min={1} max={100} step={1} required value={guests} onChange={(event) => setGuests(event.currentTarget.value) } />
        </div>

            <label htmlFor="destination">Destination</label>

        <input
        id="destination"
        name="destination"
        type="text"
        placeholder="City or hotel name"
        maxLength={200}
        required
        value={destination}
        onChange={(event) => setDestination(event.currentTarget.value)}
      /> {error && <p role="alert" >{error}</p>  }
        <button type="submit">
            search hotels
            </button>
        </form>
    )
}