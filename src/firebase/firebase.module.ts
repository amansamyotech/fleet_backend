import * as fs from 'fs';
import * as path from 'path';
import * as admin from 'firebase-admin';
import { Global, Module } from '@nestjs/common';
import { FirebaseService } from './firebase.service';

// ✅ Use root-relative path
const serviceAccountPath = path.resolve(process.cwd(), 'src/firebase/firebase-service-account.json');

// ✅ Check file exists
if (!fs.existsSync(serviceAccountPath)) {
  throw new Error(`Firebase service account file not found at: ${serviceAccountPath}`);
}

// ✅ Load JSON
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));

// ✅ Initialize Firebase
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
  exports: ['FIREBASE_ADMIN', FirebaseService],
})
export class FirebaseModule {}
