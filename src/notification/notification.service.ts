import { Injectable } from '@nestjs/common';
import { FirebaseService } from 'src/firebase/firebase.service';
import { PrismaService } from 'src/prisma/prisma.services';

@Injectable()
export class NotificationServiceNew {
  constructor(
    private prisma: PrismaService,
    private firebase: FirebaseService,
  ) {}

  // create DB record first, then try to send via FCM (so we can correlate)
  async createAndSendDriverNotification(opts: {
    driverId: number;
    bookingId?: number;
    title: string;
    body: string;
    data?: any;
    fcmToken?: string | null;
  }) {
    const { driverId, bookingId, title, body, data = {}, fcmToken } = opts;

    const record = await this.prisma.notification.create({
      data: {
        driverId,
        bookingId: bookingId ?? undefined,
        title,
        body,
        data,
        fcmToken: fcmToken ?? undefined,
      },
    });

    const payloadData = {
      ...data,
      notificationId: String(record.id),
      bookingId: bookingId ? String(bookingId) : undefined,
    };

    if (fcmToken) {
      try {
        const messageId = await this.firebase.sendNotification(
          fcmToken,
          title,
          body,
          // firebase accepts only string key-values for data — ensure values are strings
          Object.fromEntries(
            Object.entries(payloadData).map(([k, v]) => [k, v === undefined ? '' : String(v)])
          )
        );

        await this.prisma.notification.update({
          where: { id: record.id },
          data: {
            isDelivered: true,
            deliveredAt: new Date(),
            firebaseMessageId: messageId,
          },
        });
      } catch (err) {
        // store error, and if token invalid -> clear driver token
        await this.prisma.notification.update({
          where: { id: record.id },
          data: { error: String(err) },
        });

        const code = (err as any)?.code || (err as any)?.errorInfo?.code;
        if (
          code === 'messaging/registration-token-not-registered' ||
          code === 'messaging/invalid-argument'
        ) {
          await this.prisma.driver.update({
            where: { id: driverId },
            data: { fcmToken: null },
          });
        }
      }
    }

    return record;
  }

  // fetch paginated notifications for driver
  async getForDriver(driverId: number, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.notification.findMany({
        where: { driverId, isDeleted: false },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.notification.count({ where: { driverId, isDeleted: false } }),
    ]);

    return {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async markAsRead(notificationIds: number[], driverId?: number) {
    // Optionally ensure driver owns these notifications by adding driverId in where
    return this.prisma.notification.updateMany({
      where: { id: { in: notificationIds }, ...(driverId ? { driverId } : {}) },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async getUnreadCount(driverId: number) {
    const count = await this.prisma.notification.count({
      where: { driverId, isRead: false, isDeleted: false },
    });    
    return { unreadCount: count };
  }

  // optional: client can ack arrival (if they receive push from unknown source)
  async ackDelivery(notificationId: number, driverId?: number) {
    return this.prisma.notification.updateMany({
      where: { id: notificationId, ...(driverId ? { driverId } : {}) },
      data: { isDelivered: true, deliveredAt: new Date() },
    });
  }
}
