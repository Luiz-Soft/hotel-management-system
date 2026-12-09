import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { HotelsModule } from './hotels/hotels.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [HotelsModule, PrismaModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
