import { getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { onSchedule } from 'firebase-functions/v2/scheduler';

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();

export const dispatchScheduledMessages = onSchedule(
  {
    schedule: 'every 1 minutes',
    timeZone: 'America/Sao_Paulo',
    region: 'southamerica-east1',
  },
  async () => {
    const now = Timestamp.now();
    const snapshot = await db
      .collection('messages')
      .where('status', '==', 'scheduled')
      .where('scheduledAt', '<=', now)
      .limit(250)
      .get();

    if (snapshot.empty) {
      logger.info('No scheduled messages to dispatch.');
      return;
    }

    const batch = db.batch();
    snapshot.docs.forEach((messageDoc) => {
      batch.update(messageDoc.ref, {
        status: 'sent',
        sentAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });

    await batch.commit();
    logger.info('Scheduled messages marked as sent.', { count: snapshot.size });
  },
);
