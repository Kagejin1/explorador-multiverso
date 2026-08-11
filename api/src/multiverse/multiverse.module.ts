import { Module } from '@nestjs/common';
import { MultiverseController } from './multiverse.controller';
import { MultiverseService } from './multiverse.service';

@Module({
  controllers: [MultiverseController],
  providers: [MultiverseService],
})
export class MultiverseModule {}
