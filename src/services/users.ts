import {
  collection,
  doc,
  getDocs,
  setDoc,
  Timestamp,
} from "firebase/firestore";
import { api } from "../../utils/firebase/firebaseService";
import { UserWithRole } from "@/types/UserWithRole";
// import { getAuth } from "firebase/auth";

// export async function getLoggedInUserWithRole(): Promise<UserWithRole | null> {
//   const auth = getAuth();
//   const user = auth.currentUser;

//   if (!user) {
//     return null;
//   }

//   const userDocRef = doc(api, "users", user.uid);
//   const userDoc = await getDoc(userDocRef);

//   if (!userDoc.exists()) {
//     return null;
//   }

//   const { name, email, phone, date_of_birth, created_at, role_id } =
//     userDoc.data();

//   const roleDocRef = doc(api, "roles", role_id);
//   const roleDoc = await getDoc(roleDocRef);

//   if (!roleDoc.exists()) {
//     return null;
//   }

//   return {
//     id: user.uid,
//     name,
//     email,
//     phone,
//     dateOfBirth: date_of_birth,
//     role: roleDoc.data().name as "ADMIN" | "SELLER" | "CUSTOMER",
//     createdAt: created_at,
//   };
// }

export async function createUser(user: UserWithRole): Promise<void> {
  const userDocRef = doc(api, "users", user.id);

  const roles = await getDocs(collection(api, "roles"));

  const userRoleId = roles.docs.find((role) => role.data().name === user.role);

  const roleDocRef = !!userRoleId && doc(api, "roles", userRoleId?.id);

  await setDoc(userDocRef, {
    name: user.name,
    email: user.email,
    phone: user.phone,
    date_of_birth: user.dateOfBirth,
    created_at: Timestamp.now(),
    role_id: roleDocRef,
  });
}
