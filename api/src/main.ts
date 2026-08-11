import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.setGlobalPrefix('api');
  await app.listen(3002);
  console.log('Rick & Morty API escuchando en http://localhost:3002/api');
}
bootstrap();
