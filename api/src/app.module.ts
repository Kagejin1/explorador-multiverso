import { Module } from '@nestjs/common';
import { MultiverseModule } from './multiverse/multiverse.module';

@Module({
  imports: [MultiverseModule],
})
export class AppModule {}
