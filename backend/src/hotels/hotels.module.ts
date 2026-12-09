import { Module } from '@nestjs/common';
import { HotelsController } from './hotels.controller.js';
import { HotelsService } from './hotels.service.js';
import { HotelsRepository } from './hotels.repository.js';

@Module({
  controllers: [HotelsController],
  providers: [HotelsService, HotelsRepository]
})
export class HotelsModule {}
