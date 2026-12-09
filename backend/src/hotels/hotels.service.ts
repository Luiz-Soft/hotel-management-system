import { Injectable, NotFoundException } from '@nestjs/common';
import { Hotel } from './entities/hotel.entity.js';
import { randomUUID } from 'node:crypto';
import { CreateHotelDto } from './dto/create-hotel.dto.js';
import { UpdateHotelDto } from './dto/update-hotel.dto.js';
import { HotelsRepository } from './hotels.repository.js';

@Injectable()
export class HotelsService {

    constructor( private readonly HotelsRepository: HotelsRepository ) {}

    findAll(): Hotel[] {
        return this.HotelsRepository.findAll();
    }

    findOne(id: string): Hotel {
        const hotel = this.HotelsRepository.findById(id)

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

        this.HotelsRepository.save(hotel)

        return hotel;
    }

    update(id: string, dto: UpdateHotelDto): Hotel {
        const hotel = this.findOne(id);

        if(dto.city !== undefined && dto.city !==null){
            hotel.city = dto.city
        }

        if(dto.country !== undefined && dto.country !== null ){
            hotel.country = dto.country
        }

        if(dto.stars !== undefined && dto.stars !== null){
            hotel.stars = dto.stars
        }

        if(dto.name !== undefined && dto.name !== null){
            hotel.name = dto.name
        }

        this.HotelsRepository.update(hotel)

        return hotel;
    }

    remove(id: string): void{
        const hotel = this.findOne(id);
        this.HotelsRepository.remove(hotel)
    }
}
