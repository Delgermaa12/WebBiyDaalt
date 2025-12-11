import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { schoolAPI } from './usedAPI';

export async function syncUsersToFirebase(schoolId) {
  try {
    const res = await schoolAPI.getSchoolUsers(schoolId);
    const items = res.items;

    for (const user of items) {
      const ref = doc(db, 'users', user.id.toString());
      const snap = await getDoc(ref);

      const newData = {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        picture: user.picture,
        email: user.email,
        roleId: user.role?.id || null,
        updatedAt: Date.now(),
      };

      if (!snap.exists()) {
        // ⬆ Шинэ хэрэглэгч Firebase-д байхгүй бол → үүсгэнэ
        await setDoc(ref, newData);
        console.log('Added new user:', user.id);
      } else {
        const oldData = snap.data();

        // ⬆ Өөрчлөгдсөн эсэхийг шалгана
        if (
          oldData.firstName !== newData.firstName ||
          oldData.lastName !== newData.lastName ||
          oldData.picture !== newData.picture ||
          oldData.email !== newData.email ||
          oldData.roleId !== newData.roleId
        ) {
          await setDoc(ref, newData);
          console.log('Updated user:', user.id);
        } else {
          // ⬆ Өөрчлөгдөөгүй → юу ч хийхгүй
          console.log('No change:', user.id);
        }
      }
    }
  } catch (err) {
    console.error('Sync error:', err);
  }
}
