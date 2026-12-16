import { useState, type FormEvent } from 'react'
import type { operations } from '@hotel-management/api-contracts'
import { useHotelSearchStore } from '../stores/hotel-search.store'

type HotelSearchParams = operations['searchHotels']['parameters']['query']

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

        const search: HotelSearchParams = {
            destination: destination.trim(),
            checkIn,
            checkOut,
            guests: Number(guests),
        }

        console.log('Hotel search:', search)
    }

    const destination = useHotelSearchStore((state) => state.destination)
    const checkIn = useHotelSearchStore((state) => state.checkIn)
    const checkOut = useHotelSearchStore((state) => state.checkOut) 
    const guests = useHotelSearchStore((state) => state.guests)

    const updateDraft = useHotelSearchStore((state) => state.updateDraft)

    return (
        <form aria-label="Hotel search" onSubmit={ handleSubmit } >

        <div>
            <label htmlFor="check-in"> Check-in</label>
            <input id="check-in" name='checkIn' type='date' required value={checkIn} onChange={(event) => updateDraft({ checkIn: event.currentTarget.value }) } />
        </div>


        <div>
            <label htmlFor="check-out">Check-out</label>
            <input id="check-out" name="checkOut" type="date" required value={checkOut}  onChange={(event) => updateDraft({ checkOut: event.currentTarget.value })  }  />
        </div>

        <div>
            <label htmlFor="guests">Guests</label>
            <input id="guests" name="guests" type="number" min={1} max={100} step={1} required value={guests} onChange={(event) => updateDraft({ guests: event.currentTarget.value }) } />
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
         onChange={(event) => updateDraft({ destination: event.currentTarget.value })}
      /> {error && <p role="alert" >{error}</p>  }
        <button type="submit">
            search hotels
            </button>
        </form>
    )
}