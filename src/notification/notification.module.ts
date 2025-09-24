import { Module } from '@nestjs/common';
import { NotificationServiceNew } from './notification.service';
import { NotificationController } from './notification.controller';
import { PrismaService } from 'src/prisma/prisma.services';
import { FirebaseService } from 'src/firebase/firebase.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [NotificationController],
  providers: [NotificationServiceNew, PrismaService, FirebaseService],
  exports: [NotificationServiceNew],
})
export class NotificationModule {}
