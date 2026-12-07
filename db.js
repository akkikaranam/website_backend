const mongoose = require("mongoose");

const insightSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 120,
  },

  author: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 80,
  },

  category: {
    type: String,
    required: true,
    enum: [
      "AI Solutions",
      "Cloud Native",
      "Cybersecurity",
      "Engineering",
      "Talent Strategy",
      "Digital Delivery",
    ],
  },

  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 2000,
  },

  img_name: {
    type: String,
    required: true,
  },

  date: {
    type: String,
    default: () => new Date().toLocaleDateString("en-US"),
  },

  read_time: {
    type: String,
    default: "3 min read",
  },

  article_url: {
    type: String,
    default: "#",
  },
});

module.exports = mongoose.model("Insight", insightSchema);