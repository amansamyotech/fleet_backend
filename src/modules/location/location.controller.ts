import { Body, Controller, Get, Param, ParseFloatPipe, ParseIntPipe, Post } from '@nestjs/common';
import { LocationService } from './location.service';
import { CreateLocationDto } from './dto/create-location.dto';

@Controller('api/location')
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post('/create')
  async create(@Body() dto: CreateLocationDto) {
    return this.locationService.createLocation(dto);
  }

  @Get('/getById/:bookingId')
async getLocations(@Param('bookingId', ParseIntPipe) bookingId: number) {
  return this.locationService.getLocationsByBooking(bookingId);
}
 @Get('reverse/:lat/:lon')
  async reverseGeocode(
    @Param('lat', ParseFloatPipe) lat: number,
    @Param('lon', ParseFloatPipe) lon: number,
  ) {
    return this.locationService.reverseGeocode(lat, lon);
  }
  @Get('forward/:address')
async forward(@Param('address') address: string) {
  return this.locationService.forwardGeocode(address);
}
}
