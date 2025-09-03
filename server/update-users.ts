import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

async function updateUsers() {
  try {
    console.log("Starting user updates...");

    // Get all existing users
    const existingUsers = await db.select().from(users);
    console.log(`Found ${existingUsers.length} existing users`);

    // Update the first user to be Dave (Admin)
    if (existingUsers.length > 0) {
      const firstUserId = existingUsers[0].id;
      await db.update(users)
        .set({
          username: "dave",
          password: "password123", // In production, this should be hashed
          name: "Dave",
          email: "dave@levhq.com",
          role: "Admin",
          avatar: "/Avatar-1_1754317350944.png"
        })
        .where(eq(users.id, firstUserId));
      console.log("Updated first user to Dave (Admin)");

      // Delete any extra users beyond the first one
      for (let i = 1; i < existingUsers.length; i++) {
        try {
          await db.delete(users).where(eq(users.id, existingUsers[i].id));
          console.log(`Deleted extra user: ${existingUsers[i].username}`);
        } catch (err) {
          console.log(`Could not delete user ${existingUsers[i].username} due to references`);
        }
      }
    } else {
      // No users exist, create Dave
      await db.insert(users).values({
        username: "dave",
        password: "password123",
        name: "Dave",
        email: "dave@levhq.com",
        role: "Admin",
        avatar: "/Avatar-1_1754317350944.png"
      });
      console.log("Created Dave (Admin)");
    }

    // Create Jason Kelce as User
    const jasonExists = await db.select().from(users).where(eq(users.username, "jkelce"));
    if (jasonExists.length === 0) {
      await db.insert(users).values({
        username: "jkelce",
        password: "password123",
        name: "Jason Kelce",
        email: "jason.kelce@levhq.com",
        role: "User",
        avatar: "/Avatar-2_1754317350944.png"
      }).returning();
      console.log("Created Jason Kelce (User)");
    } else {
      console.log("Jason Kelce already exists");
    }

    // Show final users
    const finalUsers = await db.select().from(users);
    console.log("\n✅ User updates completed successfully!");
    console.log("Users in system:");
    finalUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} - ${user.role} (${user.username})`);
    });

    process.exit(0);
  } catch (error) {
    console.error("Error updating users:", error);
    process.exit(1);
  }
}

updateUsers();