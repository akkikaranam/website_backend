require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const Joi = require("joi");
const mongoose = require("mongoose");
const fs = require("fs");
const { randomUUID } = require("crypto");
const Insight = require("./db");

const app = express();

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
app.use(cors());

const imageFolder = path.join(__dirname, "public", "images");

fs.mkdirSync(imageFolder, { recursive: true });

const imageTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imageFolder);
  },

  filename: (req, file, cb) => {
    cb(null, randomUUID() + imageTypes[file.mimetype]);
  },
});

const upload = multer({
  storage: storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    if (imageTypes[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error("Choose a JPG, PNG, or WebP image."));
    }
  },
});

const removeUpload = (req) => {
  if (req.file) {
    fs.unlink(req.file.path, () => {});
  }
};

const validateInsight = (insight) => {
  const schema = Joi.object({
    title: Joi.string().trim().min(5).max(120).required(),

    author: Joi.string().trim().min(2).max(80).required(),

    category: Joi.string()
      .valid(
        "AI Solutions",
        "Cloud Native",
        "Cybersecurity",
        "Engineering",
        "Talent Strategy",
        "Digital Delivery"
      )
      .required(),

    description: Joi.string()
      .trim()
      .min(20)
      .max(2000)
      .required(),
  });

  return schema.validate(insight);
};

const validateEdit = (insight) => {
  const schema = Joi.object({
    title: Joi.string().trim().min(3).max(120).required(),

    description: Joi.string()
      .trim()
      .min(10)
      .max(1000)
      .required(),
  });

  return schema.validate(insight);
};

const validateId = (req, res, next) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({
      message: "Invalid article ID.",
    });
  }

  next();
};

app.get("/api/swiftmesh", async (req, res, next) => {
  try {
    const insights = await Insight.find().sort({ _id: 1 });

    res.json(insights);
  } catch (error) {
    next(error);
  }
});

app.post(
  "/api/swiftmesh",
  upload.single("image"),
  async (req, res, next) => {
    const { error, value } = validateInsight(req.body);

    if (error) {
      removeUpload(req);

      return res.status(400).json({
        message: error.details[0].message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please choose an image.",
      });
    }

    try {
      const insight = new Insight({
        ...value,
        img_name: `images/${req.file.filename}`,
      });

      await insight.save();

      res.status(201).json(insight);
    } catch (error) {
      removeUpload(req);
      next(error);
    }
  }
);

app.put(
  "/api/swiftmesh/:id",
  validateId,
  upload.single("image"),
  async (req, res, next) => {
    const { error, value } = validateEdit(req.body);

    if (error) {
      removeUpload(req);

      return res.status(400).json({
        message: error.details[0].message,
      });
    }

    try {
      const insight = await Insight.findById(req.params.id);

      if (!insight) {
        removeUpload(req);

        return res.status(404).json({
          message: "Article not found.",
        });
      }

      insight.title = value.title;
      insight.description = value.description;

      if (req.file) {
        insight.img_name = `images/${req.file.filename}`;
      }

      await insight.save();

      res.json(insight);
    } catch (error) {
      removeUpload(req);
      next(error);
    }
  }
);

app.delete(
  "/api/swiftmesh/:id",
  validateId,
  async (req, res, next) => {
    try {
      const insight = await Insight.findByIdAndDelete(
        req.params.id
      );

      if (!insight) {
        return res.status(404).json({
          message: "Article not found.",
        });
      }

      res.json(insight);
    } catch (error) {
      next(error);
    }
  }
);

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Your image must be 5 MB or smaller."
          : "There was a problem with your image upload.",
    });
  }

  if (error.message === "Choose a JPG, PNG, or WebP image.") {
    return res.status(400).json({
      message: error.message,
    });
  }

  console.error("Article request failed:", error.name);

  res.status(500).json({
    message: "Server error. Please try again.",
  });
});

const startServer = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error("MONGODB_URL is missing.");
    }

    await mongoose.connect(process.env.MONGODB_URL);

    console.log("Connected to MongoDB.");

    const port = process.env.PORT || 3001;

    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error(
      "Could not start server. Check your MongoDB connection settings."
    );

    process.exitCode = 1;
  }
};

startServer();