import { Inject, Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService {
  constructor(@Inject('FIREBASE_ADMIN') private firebaseApp: admin.app.App) {}

  async sendNotification(token: string, title: string, body: string, data: any = {}) {
    try {
      return await this.firebaseApp.messaging().send({
        token,
        notification: {
          title,
          body,
        },
        data, 
      });
    } catch (error) {
      console.error('FCM Error:', error);
      throw error;
    }
  }
}
