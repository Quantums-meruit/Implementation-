require("dotenv").config();
const app = require("./app");
const connectDatabase = require("../../members/Member-03/backend/database");

const PORT = process.env.PORT || 5000;

connectDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`MosaicLink API running on port ${PORT}`));
  })
  .catch((error) => {
    console.error("Unable to start MosaicLink API:", error.message);
    process.exit(1);
  });