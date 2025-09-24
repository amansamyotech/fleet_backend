import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.services';
import { CreateLocationDto } from './dto/create-location.dto';
import { HttpException, HttpStatus } from '@nestjs/common';
import { fetch } from 'undici';
@Injectable()
export class LocationService {
  constructor(private prisma: PrismaService) {}

 async createLocation(data: CreateLocationDto) {
      
  return this.prisma.location.create({
    data,
  });
}

//   async getLocationsByBooking(bookingId: number) {
//   return this.prisma.location.findMany({
//     where: { bookingId },
//     orderBy: { createdAt: 'desc' },
//   });
// }
async getLocationsByBooking(bookingId: number) {
  return this.prisma.location.findFirst({
    where: { bookingId },
    orderBy: { createdAt: 'desc' }, 
  });
}

async reverseGeocode(lat: number, lon: number) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
    );
    if (!response.ok) {
      throw new Error('Failed to fetch from Nominatim');
    }
    const data = await response.json();
    return data;
  } catch (err) {
    throw new HttpException(
      'Failed to fetch address',
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
async forwardGeocode(address: string) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch from Nominatim');
    }

    const data = await response.json();
    if (data) {
      return {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon),
        display_name: data[0].display_name,
      };
    }

    return null;
  } catch (err) {
    throw new HttpException(
      'Failed to fetch coordinates',
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
}
