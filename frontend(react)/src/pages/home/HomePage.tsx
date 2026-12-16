import HotelSearchForm from "../../features/hotels/components/HotelSearchForm"

export default function HomePage() {
    return(
        <main>
            <h1>FIND YOUR NEXT STAY</h1>
            <p>search hotels by destination, dates, and guests count.</p>
            <HotelSearchForm / >
        </main>
    )
}