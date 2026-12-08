import { Injectable, NotFoundException } from '@nestjs/common';
import { Hotel } from './entities/hotel.entity.js';
import { randomUUID } from 'node:crypto';
import { CreateHotelDto } from './dto/create-hotel.dto.js';

@Injectable()
export class HotelsService {
    private readonly hotels: Hotel[] = [
        new Hotel('1', 'Radisson Blu', 'Barcelona', 'Spain', 4),
        new Hotel('2', 'Hilton', 'Madrid', 'Spain', 5),
    ];

    findAll(): Hotel[] {
        return this.hotels;
    }

    findOne(id: string): Hotel {
        const hotel = this.hotels.find(hotel => hotel.id === id)

        if(!hotel){
            throw new NotFoundException(`Hotel ${id} not found`)
        }
        return hotel
    }

    create(dto: CreateHotelDto): Hotel {
        const hotel = new Hotel(
            randomUUID(),
            dto.name,
            dto.city,
            dto.country,
            dto.stars
        );

        this.hotels.push(hotel)

        return hotel;
    }

}
