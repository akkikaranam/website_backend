require("dotenv").config();

const mongoose = require("mongoose");
const Insight = require("./db");
const articles = require("./insights.json");

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);

    if ((await Insight.countDocuments()) > 0) {
      console.log(
        "Articles already exist. No data was changed."
      );

      return;
    }

    const startingArticles = articles.map(
      ({ _id, ...article }) => article
    );

    await Insight.insertMany(startingArticles);

    console.log(
      "Your starting Insights articles were added to MongoDB."
    );
  } catch (error) {
    console.error(
      "Import failed. Check your connection and insights.json file."
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();