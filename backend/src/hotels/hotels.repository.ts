import { Injectable } from '@nestjs/common';
import { Hotel } from './entities/hotel.entity.js'

@Injectable()
export class HotelsRepository {
    private readonly hotels: Hotel[] = [
        new Hotel('1', 'Radisson Blu', 'Barcelona', 'Spaim', 4),
        new Hotel('2', 'Hilton', 'Madrid', 'Spain', 5)
    ]

    findById(id: string): Hotel | undefined {
     return this.hotels.find(hotel => hotel.id === id);
        }


    findAll(): Hotel[]{
        return this.hotels;
    }

    save(hotel: Hotel): void {
        this.hotels.push(hotel)
    }

    remove(hotel: Hotel): void{
       const index = this.hotels.indexOf(hotel);
     
       if( index !== -1 ){
        this.hotels.splice(index, 1)
       }
    }

    update(hotel: Hotel): void {
        const index = this.hotels.findIndex(
            storedHotel => storedHotel.id === hotel.id
        )

        if(index===-1){
            throw new Error(`Cannot update missing hotel ${hotel.id}`)
        }

        this.hotels[index] = hotel;
    }

}


