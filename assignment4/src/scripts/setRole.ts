import { UserRecord } from "firebase-admin/auth";
import { auth } from "../config/firebaseConfig";

const main = async (): Promise<void> => {
    const [email, role] = process.argv.slice(2);
    if (!email || !role) {
        console.error("Usage: npx ts-node src/scripts/setRole.ts <email> <role>");
        process.exit(1);
    }
    const user: UserRecord = await auth.getUserByEmail(email);
    await auth.setCustomUserClaims(user.uid, { role });
    console.log(`Set role "${role}" for ${email} (uid: ${user.uid})`);
};

main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
});
