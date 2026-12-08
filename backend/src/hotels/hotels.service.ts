import { Injectable } from '@nestjs/common';
import { Hotel } from './entities/hotel.entity.js';

@Injectable()
export class HotelsService {
    private readonly hotels: Hotel[] = [
        new Hotel('1', 'Radisson Blu', 'Barcelona', 'Spain', 4),
        new Hotel('2', 'Hilton', 'Madrid', 'Spain', 5),
    ];

    findAll(): Hotel[] {
        return this.hotels;
    }

}
