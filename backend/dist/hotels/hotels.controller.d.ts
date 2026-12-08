import { HotelsService } from './hotels.service.js';
export declare class HotelsController {
    private readonly hotelsService;
    constructor(hotelsService: HotelsService);
    findAll(): import("./entities/hotel.entity.js").Hotel[];
}
