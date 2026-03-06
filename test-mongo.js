const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const { MongoClient } = require("mongodb");

// Use the raw mongodb driver directly to get a more detailed error
const uri =
  "mongodb+srv://Dhruv%20Gupta:dhruv2008@examgyan.xc1duh4.mongodb.net/examgyan";

console.log("Testing with raw MongoDB driver...");
console.log("URI:", uri.replace(/:[^:@]+@/, ":****@"));

const client = new MongoClient(uri, {
  serverSelectionTimeoutMS: 15000,
});

client
  .connect()
  .then(async () => {
    console.log("✅ Connected!");
    const db = client.db("examgyan");
    const collections = await db.listCollections().toArray();
    console.log(
      "Collections:",
      collections.map((c) => c.name),
    );
    await client.close();
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Failed:", err.message);
    console.error("Error name:", err.constructor.name);
    console.error("Error code:", err.code);
    console.error("Code name:", err.codeName);

    // Check if it's really an auth error or IP whitelist
    if (err.message.includes("bad auth")) {
      console.log("\n--- This is an AUTHENTICATION error ---");
      console.log("MongoDB Atlas is rejecting these credentials.");
      console.log("Please verify in Atlas Dashboard:");
      console.log("  1. Go to Database Access");
      console.log("  2. Check the EXACT username (case-sensitive!)");
      console.log("  3. Edit the user and reset the password");
      console.log(
        "  4. Also check Network Access - add 0.0.0.0/0 to allow all IPs",
      );
    }
    process.exit(1);
  });
