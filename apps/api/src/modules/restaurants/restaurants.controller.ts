import { Controller, Post, Get, Put, Body, Param, UseGuards } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';
import { CreateRestaurantDto, UpdateRestaurantDto } from './dto/restaurant.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@GetUser('id') userId: string, @Body() dto: CreateRestaurantDto) {
    return this.restaurantsService.create(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  findMyRestaurants(@GetUser('id') userId: string) {
    return this.restaurantsService.findMyRestaurants(userId);
  }

  @Get('public/:subdomain')
  findBySubdomain(@Param('subdomain') subdomain: string) {
    return this.restaurantsService.findBySubdomain(subdomain);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(
    @GetUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateRestaurantDto,
  ) {
    return this.restaurantsService.update(userId, id, dto);
  }
}
