import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

const db = admin.firestore();

export const sendNotificationOnNewSong = functions.firestore
  .document("music_sheets/{sheetId}")
  .onCreate(async (snapshot, context) => {
    const newSong = snapshot.data();

    // Notification details
    const notificationPayload = {
      title: "New Music Available!",
      message: `A new piece, "${newSong.title}" by ${newSong.composer}, has been added.`,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // Get all users
    try {
      const usersSnapshot = await db.collection("users").get();
      if (usersSnapshot.empty) {
        console.log("No users found to notify.");
        return;
      }

      // Create a batch write to add the notification to each user's subcollection
      const batch = db.batch();
      usersSnapshot.forEach((userDoc) => {
        const userId = userDoc.id;
        const notificationRef = db
          .collection("users")
          .doc(userId)
          .collection("notifications")
          .doc(); // Auto-generate a new ID for the notification
        batch.set(notificationRef, notificationPayload);
      });

      // Commit the batch
      await batch.commit();
      console.log(
        `Successfully sent notifications to ${usersSnapshot.size} users for new song: ${newSong.title}`
      );
    } catch (error) {
      console.error("Error sending notifications:", error);
    }
  });
