import { Global, Module } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { FirebaseService } from './firebase.service';
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!);

const firebaseApp = admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

@Global() 
@Module({
  providers: [
    {
      provide: 'FIREBASE_ADMIN',
      useValue: firebaseApp,
    },
     FirebaseService,
  ],
  exports: ['FIREBASE_ADMIN', FirebaseService,],
})
export class FirebaseModule {}
