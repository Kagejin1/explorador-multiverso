import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { MultiverseService } from './multiverse.service';

@Controller()
export class MultiverseController {
  constructor(private readonly multiverse: MultiverseService) {}

  @Get('characters')
  characters(
    @Query('page') page = '1',
    @Query('name') name = '',
    @Query('status') status = '',
    @Query('species') species = '',
    @Query('gender') gender = '',
  ) {
    return this.multiverse.characters({
      page: Math.max(1, parseInt(page, 10) || 1),
      name,
      status,
      species,
      gender,
    });
  }

  @Get('characters/:id')
  character(@Param('id', ParseIntPipe) id: number) {
    return this.multiverse.character(id);
  }

  @Get('locations')
  locations(@Query('page') page = '1', @Query('name') name = '') {
    return this.multiverse.locations({
      page: Math.max(1, parseInt(page, 10) || 1),
      name,
    });
  }

  @Get('locations/:id')
  location(@Param('id', ParseIntPipe) id: number) {
    return this.multiverse.location(id);
  }
}
