import { Test, TestingModule } from '@nestjs/testing';
import { HotelsService } from './hotels.service.js';
import { NotFoundException } from '@nestjs/common';
import { HotelsRepository } from './hotels.repository.js';
import { vi } from 'vitest';

describe('HotelsService', () => {
  let service: HotelsService;
  let repository: HotelsRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HotelsService, HotelsRepository],
    }).compile();

    repository = module.get<HotelsRepository>(HotelsRepository);
    const updateSpy = vi.spyOn(repository, 'update');
    service = module.get<HotelsService>(HotelsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates a hotel and stores it', () => {
    const dto = {
      name: 'Grand Hotel',
      city: 'Barcelona',
      country: 'Spain',
      stars: 4
    }

    const hotel = service.create(dto)

    expect(hotel).toMatchObject(dto);
    expect(hotel.id).toEqual(expect.any(String))
    expect(hotel.id).not.toBe('')
    expect( service.findOne(hotel.id) ).toEqual(hotel)   

  });

  it('updates stars while preserving the other fields', () => {
    const hotel = service.create({
      name: 'Grand Hotel',
      city: 'Barcelona',
      country: 'Spain',
      stars: 4
    })

const updateSpy = vi.spyOn(repository, 'update');
    const updated = service.update( hotel.id, {stars: 5} )
    expect(updateSpy).toHaveBeenCalledExactlyOnceWith(updated);
    expect(updated).toMatchObject({
      id: hotel.id,
      name: 'Grand Hotel',
      city: 'Barcelona',
      country: 'Spain',
      stars: 5
    })

    expect( service.findOne( hotel.id ) ).toEqual(updated)
  })

  it('removes a hotel so it can no longer be found', () => {
    const hotel = service.create( {
      name: 'Grand Hotel',
      city: 'Barcelona',
      country: 'Spain',
      stars: 4
    } )
  
  service.remove(hotel.id)
 
  expect(() => service.findOne(hotel.id) ).toThrow(NotFoundException)
  })


});
