import { Controller, Get, Param, Query, Patch, Body, Post } from '@nestjs/common';
import { NotificationServiceNew } from './notification.service';

@Controller('api/notifications')
export class NotificationController {
  constructor(private svc: NotificationServiceNew) {}
  @Get('driver/:driverId')
  async getForDriver(@Param('driverId') driverId: string|number, @Query('page') page = '1', @Query('limit') limit = '20') {
    return this.svc.getForDriver(Number(driverId), Number(page), Number(limit));
  }

  @Patch('mark-read')
  async markRead(@Body() body: { ids: number[]; driverId?: number }) {
    return this.svc.markAsRead(body.ids, body.driverId);
  }

  @Get('driver/unread-count/:driverId')
  async unreadCount(@Param('driverId') driverId: string|number) {
    return this.svc.getUnreadCount(Number(driverId));
  }

  @Post('ack')
  async ack(@Body() body: { notificationId: number; driverId?: number }) {
    return this.svc.ackDelivery(body.notificationId, body.driverId);
  }
}
